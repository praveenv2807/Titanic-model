
import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "dataset" / "train.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

# 1. Load dataset
df = pd.read_csv(DATA_PATH)

print("\n===== TITANIC AI MODEL TRAINING =====")
print("Dataset shape:", df.shape)

# 2. Select features and target
features = ["Pclass", "Sex", "Age", "Fare"]
X = df[features]
y = df["Survived"]

# 3. Preprocessing
numeric_features = ["Pclass", "Age", "Fare"]
categorical_features = ["Sex"]

numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("numeric", numeric_pipeline, numeric_features),
    ("categorical", categorical_pipeline, categorical_features)
])

# 4. Random Forest model
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        max_depth=6,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        class_weight="balanced"
    ))
])

# 5. Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# 6. Train
print("\nTraining model...")
model.fit(X_train, y_train)

# 7. Evaluate
predictions = model.predict(X_test)

print("\n===== MODEL PERFORMANCE =====")
print("Accuracy :", round(accuracy_score(y_test, predictions) * 100, 2), "%")
print("Precision:", round(precision_score(y_test, predictions) * 100, 2), "%")
print("Recall   :", round(recall_score(y_test, predictions) * 100, 2), "%")
print("F1 Score :", round(f1_score(y_test, predictions) * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

# 8. Save trained model
model_path = MODEL_DIR / "titanic_model.pkl"
joblib.dump(model, model_path)

print("\n===== MODEL SAVED SUCCESSFULLY =====")
print("Location:", model_path)