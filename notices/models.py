from datetime import datetime
from django.db import models

from users.models import Office
import mimetypes


class Notice(models.Model):
    NOTICE_TYPES = (
        ("N", "NOTICE"),
        ("C", "CIRCULAR"),
        ("D", "DIRECTIVE"),
        ("L", "LETTER"),
    )

    PRIORITIES = (
        ("U","URGENT"),
        ("I","IMPORTANT"),
    )
    notice_type = models.CharField(choices = NOTICE_TYPES, default = "N", max_length = 1)
    priority = models.CharField(max_length=1, default="", choices = PRIORITIES)
    office = models.ForeignKey(Office, on_delete=models.CASCADE, related_name="notices")
    ref_no = models.CharField(max_length=45) # AUTO GEN
    publish_date = models.DateField(auto_now_add=True) # 

    target_offices = models.ManyToManyField(Office, blank=True, related_name="tnotices")

    title = models.CharField(max_length=255)
    description = models.TextField()

    attachment = models.FileField(upload_to="notice-files/", null=True, blank=True)

    class Meta:
        db_table = "notices"

    def __str__(self):
        return self.title
    
    @property
    def is_new(self):
        return self.publish_date == datetime.now().date()

    @property
    def attachment_mimetype(self):
        return mimetypes.guess_type(self.attachment.name)[0] if self.attachment else ''

    