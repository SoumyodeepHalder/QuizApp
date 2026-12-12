from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.validators import UnicodeUsernameValidator
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers


class SignupSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=150, validators=[UnicodeUsernameValidator()])
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is taken.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        try:
            validate_password(attrs["password"], User(username=attrs["username"], email=attrs["email"]))
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": exc.messages})
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(trim_whitespace=False, max_length=128)


class StartQuizSerializer(serializers.Serializer):
    amount = serializers.IntegerField(min_value=1, max_value=50, default=10)
    category = serializers.IntegerField(required=False, allow_null=True, min_value=1)
    difficulty = serializers.ChoiceField(choices=["easy", "medium", "hard"], required=False, allow_blank=True)
    type = serializers.ChoiceField(choices=["multiple", "boolean"], required=False, allow_blank=True)


class SubmitSerializer(serializers.Serializer):
    answers = serializers.ListField(child=serializers.CharField(allow_blank=True, allow_null=True, trim_whitespace=False), max_length=50)
