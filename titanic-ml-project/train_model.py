
import pandas as pd

# Load dataset
df = pd.read_csv("dataset/train.csv")

print("\n===== TITANIC DATASET =====")

print("\nFirst 5 records:")
print(df.head())

print("\nDataset shape:")
print(df.shape)

print("\nColumn information:")
print(df.info())

print("\nMissing values:")
print(df.isnull().sum())

print("\nSurvival distribution:")
print(df["Survived"].value_counts())
