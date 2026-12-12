from django.conf import settings
from django.contrib import admin
from django.http import FileResponse, Http404
from django.urls import include, path, re_path


def frontend(request):
    """Serve the built React app; React Router handles the page URLs."""
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        raise Http404("Run `npm run build` in the frontend folder first.")
    return FileResponse(index.open("rb"), content_type="text/html")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("quiz.urls")),
    re_path(r"^(?!(?:api|admin|static|assets)(?:/|$)).*$", frontend),
]
