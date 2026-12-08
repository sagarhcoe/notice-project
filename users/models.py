from django.db import models
from django.contrib.auth.models import AbstractUser

class Office(models.Model):
    name = models.CharField(max_length = 255, unique=True)

    class Meta:
        db_table = "offices"
        ordering = ("-id",)

class User(AbstractUser):
    """
    CUSTOM USER MODEL DEFINED
    
    Users within the Django authentication system are represented by this
    model.

    Username and password are required. Other fields are optional.
    """
    ROLE_CHOICES = (
        ("ADMIN", "ADMIN"), # Manages all
        ("NOTICE_MAKER", "NOTICE_MAKER"), # Publishes Notice
        ("REPORT_VIEWER", "REPORT_VIEWER"), # Views the report
        ("USER_MANAGEMENT", "USER_MANAGEMENT"), # Manages User
        ("OFFICE_MANAGEMENT", "OFFICE_MANAGEMENT"), # Manages Office
    )

    role = models.CharField(max_length = 20, choices = ROLE_CHOICES, default="ADMIN")

    office = models.ForeignKey(Office, on_delete=models.SET_NULL, related_name="staffs", null=True)

    class Meta:
        db_table = "users"
        ordering = ("-id",)
