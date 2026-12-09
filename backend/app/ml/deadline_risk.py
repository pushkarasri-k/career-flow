"""Small deadline-risk classifier trained on synthetic demonstration data."""
import numpy as np
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier


def create_training_data(samples=600, random_state=42):
    rng = np.random.default_rng(random_state)
    days = rng.integers(0, 31, samples)
    priority = rng.integers(1, 4, samples)
    completion = rng.integers(0, 101, samples)

    risk = np.where(
        ((days <= 2) & (completion < 80)) |
        ((days <= 5) & (priority == 3) & (completion < 60)),
        "High",
        np.where(
            (days <= 7) | (completion < 30) |
            ((priority == 3) & (completion < 70)),
            "Medium",
            "Low"
        )
    )

    return np.column_stack([days, priority, completion]), risk


def train_model():
    X, y = create_training_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    model = DecisionTreeClassifier(max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    accuracy = accuracy_score(y_test, model.predict(X_test))
    return model, accuracy


MODEL, TEST_ACCURACY = train_model()


def predict_deadline_risk(days_remaining, priority, completion_percent):
    if not 0 <= days_remaining <= 365:
        raise ValueError("Invalid days remaining")
    if priority not in (1, 2, 3):
        raise ValueError("Priority must be 1, 2, or 3")
    if not 0 <= completion_percent <= 100:
        raise ValueError("Invalid completion percentage")

    return str(MODEL.predict(
        [[days_remaining, priority, completion_percent]]
    )[0])
