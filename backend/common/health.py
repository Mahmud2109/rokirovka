from django.db import DatabaseError, connection
from django.http import JsonResponse


def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return JsonResponse({"status": "ok", "application": "rokirovka", "database": "connected"})
    except DatabaseError:
        return JsonResponse({"status": "not_ready", "application": "rokirovka"}, status=503)
