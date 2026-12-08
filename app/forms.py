from django import forms

class LoginForm(forms.Form):
    username = forms.CharField()
    password = forms.CharField()

    def is_valid(self, *args, **kwargs):
        return super().is_valid(*args, **kwargs)