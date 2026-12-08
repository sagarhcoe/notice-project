from core import settings
from app.forms import LoginForm
from django.views.generic import TemplateView, ListView, DetailView, RedirectView, CreateView, UpdateView,  DeleteView

# Can use this view for login
from django.contrib.auth.views import LoginView as LoginVew, LogoutView

from django.shortcuts import redirect
# Class based
from django.contrib.auth.mixins import LoginRequiredMixin

# Decorator, function based
from django.contrib.auth.decorators import login_required


from django.contrib.auth import authenticate, login, logout

from django.contrib import messages

class HomePageView(TemplateView):
    template_name = "index.html"


class LoginView(TemplateView):
    template_name = "login.html"

    # In templateview by default 'GET' method is implemented in base class.
    # To handle login form submit, The post method is explicitly declared.
    # this post funciton accepts HTTP 'POST' method.
    def post(self, request, *args, **kwargs):
        data = request.POST
        fd = LoginForm(data=data)
        
        user = None

        if fd.is_valid():
            
            final_data = fd.cleaned_data
            # username = final_data.pop("username")
            # password = final_data.pop("password")

            user = authenticate(request, **final_data)

            if user:
                login(request, user) # Logs in the authenticated user in that request context
                messages.info(request, "Logged in successfully!",)

        if not user:
            messages.info(request, "Invalid Username Or Password", extra_tags="danger")
            return super().get(request, *args, **kwargs)

        return redirect("index")

class LogoutPageView(TemplateView):
    template_name = "logout.html"

    def post(self, request, *args, **kwargs):
        logout(request)
        messages.info(request, "Logged out successfully!",)
        return redirect(settings.LOGIN_URL)

class CircularAddView(LoginRequiredMixin, TemplateView):
    template_name = "publish.html"

class NotificationsView(LoginRequiredMixin, TemplateView):
    template_name = "notifications.html"

class TrackingView(LoginRequiredMixin, TemplateView):
    template_name = "tracking.html"

class UserManagementView(LoginRequiredMixin, TemplateView):
    template_name = "users.html"

class OfficeManagementView(LoginRequiredMixin, TemplateView):
    template_name = "offices.html"

class SettingsView(LoginRequiredMixin, TemplateView):
    template_name = "settings.html"