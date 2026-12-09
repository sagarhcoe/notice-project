# CRUD

## Create

```Office.objects.create(**kwargs)```

### Process 1
```
Office.objects.create(name="Something")
```
### Process 2
```
instance = Office(name="Something")
instance.save() # -> Real data entry into database 
```
### Equivalent SQL
```
INSERT INTO office ('name') VALUES ('Something');
```

### Update

#### Pattern 1 (Multiple Objects Update At Once)
```Office.objects.filter(**kwargs).update(**kwargs)```

##### Process 1
```
Office.objects.filter(name__startswith="A").update(publish=False)
```

#### Patern 2
```
object = Office.objects.get(**kwargs)

object = Office.objects.filter(**kwargs) .first(), .last() or any index [2] , [5]

object.any_key = "Updated Value"
object.save()
```

### Delete

#### Pattern 1 (Multiple Objects Deletion At Once)
```Office.objects.filter(**kwargs).delete()```

##### Process 1
```
Office.objects.filter(name__startswith="A").delete()
```

#### Patern 2
```
object = Office.objects.get(**kwargs)

object = Office.objects.filter(**kwargs) .first(), .last() or any index [2] , [5]

object.delete()
```

