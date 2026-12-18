from app.views import HomePageView,  NotificationsView, TrackingView, UserManagementView, OfficeManagementView, SettingsView, LoginView, LogoutPageView, CircularAddView, mark_notification
from django.urls import path


urlpatterns = [
    path("", HomePageView.as_view(), name="index"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutPageView.as_view(), name="logout"),
    
    # Authenticated Pages 
    path("add-circular/", CircularAddView.as_view(), name="circular-add"),
    path("notifications/", NotificationsView.as_view(), name="notifications"),
    path("tracking/", TrackingView.as_view(), name="tracking"),
    path("user-management/", UserManagementView.as_view(), name="user-management"),
    path("office-management/", OfficeManagementView.as_view(), name="office-management"),
    path("settings/", SettingsView.as_view(), name="settings"),
    # 
    path("mark-seen/<str:pk>/", mark_notification, name="mark-seen"),
    

]