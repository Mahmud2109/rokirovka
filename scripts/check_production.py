"""Validate production flags using a fresh in-memory test secret, never a real credential."""
import os
import secrets
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'backend'))
os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'
os.environ['DJANGO_DEBUG'] = '0'
os.environ['DJANGO_SECRET_KEY'] = secrets.token_urlsafe(64)
os.environ['DJANGO_COOKIE_SECURE'] = '1'
os.environ['DJANGO_SECURE_SSL_REDIRECT'] = '1'

import django
from django.core.management import call_command

django.setup()
call_command('check', deploy=True, fail_level='WARNING')
