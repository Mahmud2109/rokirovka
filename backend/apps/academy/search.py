from django.db.models import Q


def search_fields(fields, text):
    canonical = text.translate(str.maketrans({"'": "‘", "’": "‘", "ʻ": "‘", "ʼ": "‘", "`": "‘"}))
    variants = {text, canonical, canonical.replace("‘", "'")}
    query = Q()
    for field in fields:
        for value in variants:
            query |= Q(**{field + "__icontains": value})
    return query
