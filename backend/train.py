"""Latih Naive Bayes + buat grafik. Label: 1 = phishing, 0 = aman."""
import sys
import joblib, pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (ConfusionMatrixDisplay, classification_report,
                             confusion_matrix, precision_recall_fscore_support)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

path = sys.argv[1] if len(sys.argv) > 1 else "data/emails.csv"
df = pd.read_csv(path)
# samakan nama kolom dari berbagai dataset Kaggle
df = df.rename(columns={"text_combined": "text", "Email Text": "text", "Email Type": "label"})
df["label"] = df["label"].replace({"Phishing Email": 1, "Safe Email": 0})
df = df[["text", "label"]].dropna().drop_duplicates("text")
df["label"] = df["label"].astype(int)
print("Data:", len(df), df.label.value_counts().to_dict())

Xtr, Xte, ytr, yte = train_test_split(df.text, df.label, test_size=0.2,
                                      stratify=df.label, random_state=42)
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, max_features=100_000),
                      MultinomialNB(alpha=0.3))
model.fit(Xtr, ytr)
pred = model.predict(Xte)
print(classification_report(yte, pred, target_names=["aman", "phishing"], zero_division=0))
print("Confusion matrix:\n", confusion_matrix(yte, pred))
joblib.dump(model, "model_nb.joblib")

# Grafik 1: confusion matrix
ConfusionMatrixDisplay.from_predictions(yte, pred, display_labels=["aman", "phishing"],
                                        cmap="Blues", values_format="d")
plt.title("Confusion Matrix Naive Bayes")
plt.savefig("confusion_matrix.png", dpi=150, bbox_inches="tight")

# Grafik 2: precision, recall, F1 untuk kelas phishing
p, r, f, _ = precision_recall_fscore_support(yte, pred, average="binary", zero_division=0)
plt.figure()
bars = plt.bar(["Precision", "Recall", "F1-score"], [p, r, f])
plt.bar_label(bars, fmt="%.3f")
plt.ylim(0, 1.1)
plt.title("Evaluasi Deteksi Phishing")
plt.savefig("evaluasi.png", dpi=150, bbox_inches="tight")
print("Grafik tersimpan: confusion_matrix.png dan evaluasi.png")