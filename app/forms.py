from users.models import Office, User
from django import forms
from django.contrib.auth.hashers import make_password

class LoginForm(forms.Form):
    username = forms.CharField()
    password = forms.CharField()

    def is_valid(self, *args, **kwargs):
        return super().is_valid(*args, **kwargs)


class OfficeForm(forms.ModelForm):
    class Meta:
        model = Office
        fields = "__all__"


class UserForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ["username", "email", "password", "office", "role"]

    def save(self, *args, **kwargs):
        password = self.instance.password        
        hashed_password = make_password(password) # Hashes the raw password
        self.instance.password = hashed_password
        instance = super().save(*args, **kwargs)
        return instance