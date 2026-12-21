"""What Veil can hide, grouped for the "What should Veil hide?" picker (onboarding and Settings).

Each group: (id, label, example, [(category, label), ...]). Categories come from the detectors
(regex_detector, ner, classifier). A category missing here is always hidden, so new detectors are safe by default.
"""

GROUPS = [
    ("names", "Names", "Maria Gonzalez", [("name", "Full names")]),
    ("emails", "Emails", "maria@example.com", [("email", "Email addresses")]),
    ("phones", "Phone numbers", "(555) 010-2299", [("phone", "Phone numbers")]),
    ("places", "Addresses and places", "12 Oak St, Denver", [
        ("address", "Street addresses"), ("location", "Cities and countries")]),
    ("keys", "Passwords and keys", "API keys, tokens, PINs", [
        ("password", "Passwords"), ("api_key", "API keys"), ("private_key", "Private keys"),
        ("aws_access_key", "AWS access keys"), ("aws_secret_key", "AWS secret keys"),
        ("github_token", "GitHub tokens"), ("slack_token", "Slack tokens"), ("jwt", "JWTs"),
        ("bearer_token", "Bearer tokens"), ("access_token", "Access tokens"), ("secret_key", "Secret keys"),
        ("credential", "Other credentials"), ("connection_string", "Database URLs"),
        ("high_entropy_secret", "Random-looking strings"), ("access_code", "PINs and access codes"),
        ("recovery_phrase", "Recovery phrases"), ("security_answer", "Security answers")]),
    ("money", "Cards and banking", "Card and account numbers", [
        ("credit_card", "Card numbers"), ("card_expiry", "Card expiry dates"),
        ("bank_account", "Bank account numbers"), ("iban", "IBANs"), ("salary", "Salaries")]),
    ("ids", "ID numbers", "SSN, passport, birthday", [
        ("ssn", "Social Security numbers"), ("id_number", "Passport and license numbers"),
        ("date_of_birth", "Dates of birth")]),
    ("other", "Other", "Companies, IP addresses", [
        ("organization", "Company names"), ("ip_address", "IP addresses"),
        ("sensitive_context", "Lines that look sensitive")]),
]


def as_qml():
    return [{"id": g, "label": label, "example": ex, "kinds": [{"id": k, "label": kl} for k, kl in kinds]}
            for g, label, ex, kinds in GROUPS]


def keep(findings, off):
    """Drop findings whose category the user switched off."""
    return [f for f in findings if f["category"] not in off]


if __name__ == "__main__":
    cats = [k for *_, kinds in GROUPS for k, _ in kinds]
    assert len(cats) == len(set(cats)), "a category is listed twice"
    fs = [{"category": "name"}, {"category": "email"}, {"category": "brand_new"}]
    assert keep(fs, {"name"}) == fs[1:]
    print("ok")
