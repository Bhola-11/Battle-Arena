from django import forms
from django.contrib.auth.models import User
from .models import PlayerProfile, UserPreference

class UserRegisterForm(forms.ModelForm):
    password = forms.CharField(widget=forms.PasswordInput(attrs={
        'class': 'form-control cyber-input',
        'placeholder': 'Enter your password',
    }))
    password_confirm = forms.CharField(widget=forms.PasswordInput(attrs={
        'class': 'form-control cyber-input',
        'placeholder': 'Confirm your password',
    }))

    class Meta:
        model = User
        fields = ['username', 'email']
        widgets = {
            'username': forms.TextInput(attrs={'class': 'form-control cyber-input', 'placeholder': 'Fighter Tag / Username'}),
            'email': forms.EmailInput(attrs={'class': 'form-control cyber-input', 'placeholder': 'Email Address'}),
        }

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        password_confirm = cleaned_data.get("password_confirm")

        if password and password_confirm and password != password_confirm:
            raise forms.ValidationError("Passwords do not match!")
        return cleaned_data

class ProfileUpdateForm(forms.ModelForm):
    class Meta:
        model = PlayerProfile
        fields = ['nickname', 'avatar_icon', 'favorite_character']
        widgets = {
            'nickname': forms.TextInput(attrs={'class': 'form-control cyber-input', 'placeholder': 'Custom Nickname'}),
            'avatar_icon': forms.Select(choices=[
                ('ignis', 'Ignis (Blaze Striker)'),
                ('zephyr', 'Zephyr (Gale Ronin)'),
                ('goliath', 'Goliath (Titan Breaker)'),
                ('nyx', 'Nyx (Shadow Weaver)'),
            ], attrs={'class': 'form-control cyber-input'}),
            'favorite_character': forms.Select(choices=[
                ('Ignis', 'Ignis'),
                ('Zephyr', 'Zephyr'),
                ('Goliath', 'Goliath'),
                ('Nyx', 'Nyx'),
            ], attrs={'class': 'form-control cyber-input'}),
        }

class UserPreferenceForm(forms.ModelForm):
    class Meta:
        model = UserPreference
        fields = ['sound_volume', 'music_volume', 'show_hitboxes', 'show_input_history']
        widgets = {
            'sound_volume': forms.NumberInput(attrs={'class': 'form-control cyber-input', 'step': '0.1', 'min': '0', 'max': '1'}),
            'music_volume': forms.NumberInput(attrs={'class': 'form-control cyber-input', 'step': '0.1', 'min': '0', 'max': '1'}),
            'show_hitboxes': forms.CheckboxInput(attrs={'class': 'cyber-checkbox'}),
            'show_input_history': forms.CheckboxInput(attrs={'class': 'cyber-checkbox'}),
        }
