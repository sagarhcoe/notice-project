from django.utils import numberformat
import enum
import django.utils.numberformat
from django.db.models import enums
from django.urls import reverse_lazy, reverse
from notices.models import Notice
import random
from users.models import Office, User
from core import settings
from app.forms import LoginForm, OfficeForm, UserForm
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

class HomePageView(ListView):
    template_name = "index.html"
    queryset = Notice.objects.all().order_by("-publish_date")
    paginate_by = 1

    def get_context_data(self, **kwargs):
        data = super().get_context_data(**kwargs)
        # breakpoint()
        page_obj = data.get("page_obj")

        # COMMENT TO UNDERSTAND PAGINATOR
        for num in page_obj.paginator.page_range:
            if num == page_obj.number:
                print(f"ACTIVE {num}")
            elif num == 1 or num == page_obj.paginator.num_pages or num > (page_obj.number -3) and num < (page_obj.number+ 3) :
                print(f"?page={num}")
            elif num == (page_obj.number-3) or num == (page_obj.number + 3):
                print(f"&hellip;")
            else:
                print(f"SKIPPED PAGE >>> {num}")
        
        return data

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

# Logged in routes

class OfficeManagementView(LoginRequiredMixin, ListView):
    template_name = "offices.html"
    queryset = Office.objects.all()
    paginate_by = 10

    def post(self, request, *args, **kwargs):
        form = OfficeForm(data=request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Office added successfully!")
        else:
            messages.info(request, " ".join(i[0] for i in form.errors.values()), extra_tags="danger")
        
        return redirect("office-management")

class UserManagementView(LoginRequiredMixin, ListView):
    template_name = "users.html"
    queryset = User.objects.all()
    paginate_by = 10

    def get_context_data(self, *args, **kwargs):
        data = super().get_context_data(*args, **kwargs)
        data.update(
            offices = Office.objects.all(),
        )
        return data

    def post(self, request, *args, **kwargs):
        form = UserForm(data=request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "User added successfully!")
        else:
            messages.info(request, " ".join(i[0] for i in form.errors.values()), extra_tags="danger")
        
        return redirect("user-management")


class CircularAddView(LoginRequiredMixin, CreateView):
    template_name = "publish.html"
    model = Notice
    # queryset = Notice.objects.all()
    fields = "__all__"
    # form_class=Something
    success_url = reverse_lazy("index")

    def get_context_data(self, **kwargs):
        data = super().get_context_data(**kwargs)
        
        random_int = random.randint(0,99999999)
        dynamic_no = f"{random_int}".zfill(8)

        data.update(
            offices = Office.objects.all(),
            dynamic_ref_no=dynamic_no,
        )
        return data

    def form_invalid(self, form=None):        
        """If the form is invalid, render the invalid form."""
        messages.info(self.request,f"Invalid Data, {form.errors}")
        return self.render_to_response(self.get_context_data(form=form))
    
    
    def form_valid(self, form):
        """If the form is valid, save the associated model."""
        self.object = form.save()
        messages.success(self.request, f"Notice Added Successfully!")
        return super().form_valid(form)



class NotificationsView(LoginRequiredMixin, TemplateView):
    template_name = "notifications.html"

class TrackingView(LoginRequiredMixin, TemplateView):

    template_name = "tracking.html"

class SettingsView(LoginRequiredMixin, TemplateView):
    template_name = "settings.html"