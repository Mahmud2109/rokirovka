from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import NotAuthenticated, ValidationError
from rest_framework.serializers import IntegerField
from rest_framework.views import exception_handler as drf_exception_handler


def exception_handler(exc, context):
    if isinstance(exc, DjangoValidationError):
        exc = ValidationError(exc.messages)
    if isinstance(exc, (ValueError, KeyError)):
        exc = ValidationError("So‘rovdagi ma’lumotlarni tekshiring.")
    return drf_exception_handler(exc, context)


def member(request):
    if not request.user.is_authenticated:
        raise NotAuthenticated("Davom etish uchun mehmon profilini yoki akkauntni oching.")
    return request.user


def integer(value):
    """Reject null, containers and fractional numbers before business validation."""
    return IntegerField().run_validation(value)
