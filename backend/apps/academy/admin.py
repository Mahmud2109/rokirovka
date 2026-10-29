from django.contrib import admin

from .models import Bookmark, GlossaryTerm, Guide, Lesson, LessonProgress, Resource, Stage


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ["title", "stage", "order", "is_published"]
    list_filter = ["stage", "is_published"]
    search_fields = ["title", "slug", "summary"]
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "kind", "level"]
    list_filter = ["kind", "level"]
    search_fields = ["title", "author"]


admin.site.register([Stage, GlossaryTerm, LessonProgress, Bookmark])


@admin.register(Guide)
class GuideAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "minutes", "is_published"]
    list_filter = ["category", "is_published"]
    search_fields = ["title", "summary"]
    prepopulated_fields = {"slug": ("title",)}


admin.site.site_header = "Rokirovka tahririyati"
admin.site.site_title = "Rokirovka Admin"
admin.site.index_title = "Kontent va platforma boshqaruvi"
