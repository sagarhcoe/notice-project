from django.http import JsonResponse
from django.db.models.query import QuerySet
from datetime import datetime
from django.urls import reverse_lazy
from notices.models import Notice, Notifications
import random
from users.models import Office, User
from core import settings
from app.forms import LoginForm, OfficeForm, UserForm
from django.views.generic import TemplateView, ListView, DetailView, RedirectView, CreateView, UpdateView,  DeleteView

# Can use this view for login
# from django.contrib.auth.views import LoginView , LogoutView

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
    paginate_by = 9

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

        unread_count = 0
        urgent_count = self.queryset.filter(priority="U").count()
        published_today_count = self.queryset.filter(publish_date=datetime.now().date()).count()

        data.update(
            unread_count = unread_count,
            urgent_count = urgent_count,
            published_today_count = published_today_count,
        )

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

from django.db.transaction import atomic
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
    
    def push_notifications(self):
        notice : Notice =  self.object
        all_offices = notice.target_offices.all()
        
        users = []
        notifications = []
        
        # Looping over all target offices  
        for office in all_offices:
            # Getting all the users realting to each office
            office_users: QuerySet[User] = office.staffs.all()
            users = [*users, *list(office_users)]

        # Looping over all target users
        for user in users:
            # Making Noticiation instance for every target user
            notifications.append(
                # instantiating the Notification class
                Notifications(
                    notice = notice,
                    user = user,
                )
            )

        # Bulk create
        # Insets all items or model's instance at once 
        Notifications.objects.bulk_create(notifications)
    
    @atomic
    def form_valid(self, form):
        """If the form is valid, save the associated model."""
        self.object = form.save()
        messages.success(self.request, f"Notice Added Successfully!")
        response = super().form_valid(form)
        
        # At this instance, the object is created and is found with self.object
        # This function is responsible to push notification to the intended office users 
        self.push_notifications()

        return response

class NotificationsView(LoginRequiredMixin, TemplateView):
    template_name = "notifications.html"

class TrackingView(LoginRequiredMixin, TemplateView):
    template_name = "tracking.html"

class SettingsView(LoginRequiredMixin, TemplateView):
    template_name = "settings.html"

@login_required
def mark_notification(request, pk):
    user : User = request.user

    notification : Notifications = Notifications.objects.filter(user=user, notice_id=pk).first()

    if notification:  
        notification.is_read = True
        notification.save(update_fields=["is_read"])

        data = {"message":"Read Successfully"}
        status_code = 200
    else:  
        data = {"message":"Read Unsuccess"}
        status_code = 400

    response = JsonResponse(data)
    response.status_code = status_code

    return response 
