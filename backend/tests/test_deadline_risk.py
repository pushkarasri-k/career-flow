from app.ml.deadline_risk import predict_deadline_risk, TEST_ACCURACY

def test_model_accuracy_is_valid():
    assert 0 <= TEST_ACCURACY <= 1
    assert TEST_ACCURACY >= 0.70

def test_prediction_returns_valid_class():
    result = predict_deadline_risk(3, 1, 20)
    assert result in ("Low", "Medium", "High", "0", "1", "2")

def test_invalid_days_are_rejected():
    try:
        predict_deadline_risk(-1, 1, 20)
        assert False, "Expected ValueError"
    except ValueError:
        pass
