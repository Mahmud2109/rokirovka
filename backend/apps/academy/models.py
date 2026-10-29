from django.conf import settings
from django.db import models


class Stage(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=250)
    description = models.TextField()
    icon = models.CharField(max_length=40)
    color = models.CharField(max_length=20)
    order = models.PositiveSmallIntegerField()
    objectives = models.JSONField(default=list)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.title


class Lesson(models.Model):
    slug = models.SlugField(unique=True)
    stage = models.ForeignKey(Stage, on_delete=models.CASCADE, related_name="lessons")
    title = models.CharField(max_length=180)
    summary = models.TextField()
    order = models.PositiveSmallIntegerField()
    minutes = models.PositiveSmallIntegerField(default=7)
    sections = models.JSONField(default=list)
    exercises = models.JSONField(default=list)
    sources = models.JSONField(default=list)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["stage__order", "order"]

    def __str__(self):
        return self.title


class LessonProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    solved = models.JSONField(default=list)
    attempts = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    review_due = models.DateTimeField(null=True, blank=True)
    review_level = models.PositiveSmallIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "lesson"], name="unique_lesson_progress")]


class Resource(models.Model):
    slug = models.SlugField(unique=True)
    kind = models.CharField(max_length=20, default="book")
    title = models.CharField(max_length=220)
    author = models.CharField(max_length=180)
    description = models.TextField()
    level = models.CharField(max_length=30)
    topics = models.JSONField(default=list)
    language = models.CharField(max_length=30)
    url = models.URLField(max_length=700)
    sample_url = models.URLField(max_length=700, blank=True)
    color = models.CharField(max_length=20)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order"]


class Bookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    kind = models.CharField(max_length=20)
    slug = models.SlugField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "kind", "slug"], name="unique_bookmark")]


class GlossaryTerm(models.Model):
    term = models.CharField(max_length=80, unique=True)
    english = models.CharField(max_length=80)
    russian = models.CharField(max_length=80, blank=True)
    description = models.TextField()


class Guide(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=200)
    summary = models.TextField()
    category = models.CharField(max_length=60)
    icon = models.CharField(max_length=40, default="Compass")
    color = models.CharField(max_length=20, default="#d2e7a2")
    minutes = models.PositiveSmallIntegerField(default=5)
    sections = models.JSONField(default=list)
    takeaways = models.JSONField(default=list)
    links = models.JSONField(default=list)
    order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title
