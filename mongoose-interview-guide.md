# Mongoose Interview Questions and Answers Guide

## Table of Contents

1. [Introduction to Mongoose](#introduction-to-mongoose)
2. [Basic Mongoose Concepts](#basic-mongoose-concepts)
3. [Mongoose Schema and Models](#mongoose-schema-and-models)
4. [CRUD Operations](#crud-operations)
5. [Validation in Mongoose](#validation-in-mongoose)
6. [Middleware in Mongoose](#middleware-in-mongoose)
7. [Querying in Mongoose](#querying-in-mongoose)
8. [Complex Queries](#complex-queries)
9. [Populate and References](#populate-and-references)
10. [Aggregation Framework](#aggregation-framework)
11. [Performance Optimization](#performance-optimization)
12. [Best Practices](#best-practices)
13. [30-Day Learning Plan](#30-day-learning-plan)

## Introduction to Mongoose

### What is Mongoose?

**Answer:** Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a schema-based solution to model application data and includes built-in type casting, validation, query building, business logic hooks, and more. Mongoose acts as a front end to MongoDB, making it easier to work with MongoDB in a Node.js environment.

### Why use Mongoose instead of the native MongoDB driver?

**Answer:** Mongoose provides several advantages over the native MongoDB driver:

1. **Schema Definition**: Mongoose allows you to define schemas for your data, ensuring consistency.
2. **Validation**: Built-in validation for schema fields.
3. **Middleware**: Supports pre and post hooks for common operations.
4. **Query Building**: Provides a more intuitive API for building complex queries.
5. **Type Casting**: Automatically casts properties to their defined types.
6. **Business Logic**: Allows you to define methods on your models.
7. **Population**: Makes it easier to work with relationships between data.

### How do you install and set up Mongoose in a Node.js project?

**Answer:** You can install Mongoose using npm or yarn:

```bash
npm install mongoose
# or
yarn add mongoose
```

Basic setup to connect to MongoDB:

```javascript
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/myDatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));
```

In ES6 syntax:

```javascript
import mongoose from 'mongoose';

// Connect to MongoDB
try {
  await mongoose.connect('mongodb://localhost:27017/myDatabase', {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  console.log('Connected to MongoDB');
} catch (err) {
  console.error('Could not connect to MongoDB', err);
}
```

## Basic Mongoose Concepts

### What is the difference between MongoDB and Mongoose?

**Answer:** 
- **MongoDB** is a NoSQL database that stores data in flexible, JSON-like documents.
- **Mongoose** is an ODM (Object Data Modeling) library for MongoDB and Node.js that provides a schema-based solution to model application data.

MongoDB is the actual database system, while Mongoose is a JavaScript library that makes it easier to interact with MongoDB from a Node.js application.

### Explain the concept of Schema in Mongoose.

**Answer:** A Schema in Mongoose defines the structure of documents within a collection. It specifies the fields that a document can have, their types, default values, validators, and other properties. Schemas are the blueprints for MongoDB documents.

Example of a basic schema:

```javascript
const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  name: String,
  email: {
    type: String,
    required: true,
    unique: true
  },
  age: {
    type: Number,
    min: 18
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});
```

### What are the main data types supported in Mongoose schemas?

**Answer:** Mongoose supports the following SchemaTypes:

1. **String**: For string values
2. **Number**: For numeric values
3. **Date**: For date values
4. **Buffer**: For binary data
5. **Boolean**: For true/false values
6. **Mixed** (mongoose.Schema.Types.Mixed): For any type of data
7. **ObjectId** (mongoose.Schema.Types.ObjectId): For MongoDB document IDs
8. **Array**: For arrays of values
9. **Decimal128**: For high-precision decimal values
10. **Map**: For key-value pairs
11. **UUID**: For UUID values (added in newer versions)
12. **Double**: For double-precision floating-point numbers
13. **Int32**: For 32-bit integers

## Mongoose Schema and Models

### What is a Model in Mongoose?

**Answer:** A Model in Mongoose is a constructor compiled from a Schema definition. Models are responsible for creating and reading documents from the underlying MongoDB database. They represent a collection in the database and provide an interface for querying, creating, updating, and deleting documents.

Example of creating a model:

```javascript
const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  name: String,
  email: String,
  age: Number
});

// Create a model from the schema
const User = mongoose.model('User', userSchema);

// Now you can use User to interact with the 'users' collection
```

### How do you define a schema with validation in Mongoose?

**Answer:** You can define validation rules within your schema definition:

```javascript
const productSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    enum: {
      values: ['electronics', 'clothing', 'food', 'books'],
      message: '{VALUE} is not a supported category'
    }
  },
  email: {
    type: String,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: props => `${props.value} is not a valid email address!`
    }
  },
  inStock: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true // This field cannot be changed after document creation
  }
});
```

### What are Virtuals in Mongoose?

**Answer:** Virtuals are properties that are not stored in MongoDB. They are computed properties that are defined on the schema. Virtuals can have getters and setters to define custom behavior.

Example of a virtual property:

```javascript
const userSchema = new Schema({
  firstName: String,
  lastName: String
});

// Define a virtual for the full name
userSchema.virtual('fullName')
  .get(function() {
    return `${this.firstName} ${this.lastName}`;
  })
  .set(function(fullName) {
    const parts = fullName.split(' ');
    this.firstName = parts[0];
    this.lastName = parts[1];
  });

const User = mongoose.model('User', userSchema);

const user = new User({ firstName: 'John', lastName: 'Doe' });
console.log(user.fullName); // 'John Doe'

user.fullName = 'Jane Smith';
console.log(user.firstName); // 'Jane'
console.log(user.lastName); // 'Smith'
```

### What are instance methods and static methods in Mongoose?

**Answer:** 

**Instance methods** are methods that are defined on the document instances. They are available on each document created from a model.

```javascript
userSchema.methods.getFullName = function() {
  return `${this.firstName} ${this.lastName}`;
};

// Usage
const user = await User.findOne({ firstName: 'John' });
console.log(user.getFullName()); // 'John Doe'
```

**Static methods** are methods that are defined on the Model itself, not on the document instances.

```javascript
userSchema.statics.findByName = function(name) {
  return this.find({ firstName: new RegExp(name, 'i') });
};

// Usage
const users = await User.findByName('john');
```

## CRUD Operations

### How do you create a new document in Mongoose?

**Answer:** There are several ways to create a new document in Mongoose:

**Method 1: Using the Model constructor and save()**

```javascript
const User = mongoose.model('User', userSchema);

const user = new User({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30
});

try {
  const savedUser = await user.save();
  console.log('User saved:', savedUser);
} catch (err) {
  console.error('Error saving user:', err);
}
```

**Method 2: Using Model.create()**

```javascript
try {
  const user = await User.create({
    name: 'Jane Smith',
    email: 'jane@example.com',
    age: 25
  });
  console.log('User created:', user);
} catch (err) {
  console.error('Error creating user:', err);
}
```

**Method 3: Using Model.insertMany() for multiple documents**

```javascript
try {
  const users = await User.insertMany([
    { name: 'Alice', email: 'alice@example.com', age: 28 },
    { name: 'Bob', email: 'bob@example.com', age: 32 }
  ]);
  console.log('Users created:', users);
} catch (err) {
  console.error('Error creating users:', err);
}
```

### How do you find documents in Mongoose?

**Answer:** Mongoose provides several methods to find documents:

**Find all documents in a collection**

```javascript
const users = await User.find();
```

**Find documents that match specific criteria**

```javascript
const users = await User.find({ age: { $gte: 18 } });
```

**Find a single document**

```javascript
const user = await User.findOne({ email: 'john@example.com' });
```

**Find a document by its ID**

```javascript
const user = await User.findById('60a1e7f32d1b8c2d9c5e7e1a');
```

**Find with projection (selecting specific fields)**

```javascript
const users = await User.find({}, 'name email -_id'); // Include name and email, exclude _id
```

**Find with sorting**

```javascript
const users = await User.find().sort({ age: -1 }); // Sort by age in descending order
```

**Find with pagination**

```javascript
const page = 2;
const limit = 10;
const users = await User.find()
  .skip((page - 1) * limit)
  .limit(limit);
```

### How do you update documents in Mongoose?

**Answer:** Mongoose provides several methods to update documents:

**Update a document using findById and save**

```javascript
const user = await User.findById('60a1e7f32d1b8c2d9c5e7e1a');
if (user) {
  user.name = 'New Name';
  user.age = 35;
  await user.save();
}
```

**Update a document using findByIdAndUpdate**

```javascript
const updatedUser = await User.findByIdAndUpdate(
  '60a1e7f32d1b8c2d9c5e7e1a',
  { name: 'New Name', age: 35 },
  { new: true, runValidators: true } // Return the updated document and run validators
);
```

**Update a document using updateOne**

```javascript
const result = await User.updateOne(
  { email: 'john@example.com' },
  { $set: { name: 'New Name', age: 35 } }
);
```

**Update multiple documents using updateMany**

```javascript
const result = await User.updateMany(
  { age: { $lt: 18 } },
  { $set: { isMinor: true } }
);
```

### How do you delete documents in Mongoose?

**Answer:** Mongoose provides several methods to delete documents:

**Delete a document using findByIdAndDelete**

```javascript
const deletedUser = await User.findByIdAndDelete('60a1e7f32d1b8c2d9c5e7e1a');
```

**Delete a document using deleteOne**

```javascript
const result = await User.deleteOne({ email: 'john@example.com' });
```

**Delete multiple documents using deleteMany**

```javascript
const result = await User.deleteMany({ age: { $lt: 18 } });
```

## Validation in Mongoose

### What types of validation does Mongoose provide?

**Answer:** Mongoose provides several built-in validators:

1. **Required Validator**: Ensures a field exists
   ```javascript
   name: { type: String, required: true }
   ```

2. **Type Validator**: Ensures a field is of the correct type
   ```javascript
   age: { type: Number }
   ```

3. **Min/Max Validators**: For numeric values
   ```javascript
   age: { type: Number, min: 18, max: 100 }
   ```

4. **Length Validators**: For strings
   ```javascript
   username: { type: String, minlength: 3, maxlength: 50 }
   ```

5. **Enum Validator**: Ensures a value is one of a predefined set
   ```javascript
   status: { type: String, enum: ['active', 'inactive', 'pending'] }
   ```

6. **Match Validator**: Ensures a string matches a regular expression
   ```javascript
   email: { type: String, match: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/ }
   ```

7. **Custom Validators**: Define your own validation logic
   ```javascript
   password: {
     type: String,
     validate: {
       validator: function(v) {
         return /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/.test(v);
       },
       message: 'Password must contain at least one number, one lowercase and one uppercase letter, and be at least 8 characters long'
     }
   }
   ```

### How do you handle validation errors in Mongoose?

**Answer:** Validation errors in Mongoose can be handled using try-catch blocks:

```javascript
try {
  const user = new User({
    name: '',  // This will trigger a validation error if name is required
    email: 'invalid-email',  // This will trigger a validation error if email format is validated
    age: 15  // This will trigger a validation error if minimum age is 18
  });
  
  await user.save();
} catch (err) {
  if (err.name === 'ValidationError') {
    // Handle validation errors
    for (const field in err.errors) {
      console.log(`${field}: ${err.errors[field].message}`);
    }
  } else {
    // Handle other errors
    console.error('Error:', err);
  }
}
```

### How do you create custom validators in Mongoose?

**Answer:** You can create custom validators by providing a validator function and an error message:

```javascript
const userSchema = new Schema({
  password: {
    type: String,
    required: true,
    validate: {
      validator: function(value) {
        // Password must contain at least one number, one lowercase and one uppercase letter,
        // and be at least 8 characters long
        return /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/.test(value);
      },
      message: 'Password must contain at least one number, one lowercase and one uppercase letter, and be at least 8 characters long'
    }
  },
  age: {
    type: Number,
    validate: {
      validator: function(value) {
        // Custom logic: age must be even
        return value % 2 === 0;
      },
      message: props => `${props.value} is not an even number!`
    }
  }
});
```

## Middleware in Mongoose

### What is middleware in Mongoose?

**Answer:** Middleware (also called pre and post hooks) are functions that are passed control during the execution of asynchronous functions. Mongoose has 4 types of middleware: document middleware, model middleware, aggregate middleware, and query middleware.

Middleware is specified on the schema level and is useful for writing plugins, performing validation, enforcing business rules, or implementing logging.

### What are the different types of middleware in Mongoose?

**Answer:** Mongoose supports four types of middleware:

1. **Document Middleware**: Functions that execute when you call methods like `save`, `validate`, `remove` on a document instance.

2. **Query Middleware**: Functions that execute when you call query methods like `find`, `findOne`, `updateOne`, `deleteOne`, etc.

3. **Aggregate Middleware**: Functions that execute when you call `aggregate` on a model.

4. **Model Middleware**: Functions that execute when you call static methods on a model like `Model.insertMany`.

### How do you define pre and post hooks in Mongoose?

**Answer:** 

**Pre hooks** are executed before the operation:

```javascript
// Document middleware example: pre-save hook
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash the password with a salt of 10 rounds
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Query middleware example: pre-find hook
userSchema.pre('find', function() {
  // Add a condition to exclude deleted users
  this.find({ isDeleted: { $ne: true } });
});
```

**Post hooks** are executed after the operation:

```javascript
// Document middleware example: post-save hook
userSchema.post('save', function(doc, next) {
  console.log(`A new user was created: ${doc.name}`);
  next();
});

// Query middleware example: post-find hook
userSchema.post('find', function(docs, next) {
  console.log(`Found ${docs.length} documents`);
  next();
});
```

## Querying in Mongoose

### What are the basic query methods in Mongoose?

**Answer:** Mongoose provides several methods for querying documents:

1. **find()**: Finds all documents that match a specified criteria
   ```javascript
   const users = await User.find({ age: { $gte: 18 } });
   ```

2. **findOne()**: Finds the first document that matches a specified criteria
   ```javascript
   const user = await User.findOne({ email: 'john@example.com' });
   ```

3. **findById()**: Finds a document by its ID
   ```javascript
   const user = await User.findById('60a1e7f32d1b8c2d9c5e7e1a');
   ```

4. **countDocuments()**: Counts the number of documents that match a specified criteria
   ```javascript
   const count = await User.countDocuments({ age: { $gte: 18 } });
   ```

5. **distinct()**: Finds the distinct values for a specified field
   ```javascript
   const distinctAges = await User.distinct('age');
   ```

### How do you use query operators in Mongoose?

**Answer:** Mongoose supports MongoDB's query operators. Here are some examples:

**Comparison Operators**

```javascript
// Equal to
const users = await User.find({ age: 25 });

// Not equal to
const users = await User.find({ age: { $ne: 25 } });

// Greater than
const users = await User.find({ age: { $gt: 25 } });

// Greater than or equal to
const users = await User.find({ age: { $gte: 25 } });

// Less than
const users = await User.find({ age: { $lt: 25 } });

// Less than or equal to
const users = await User.find({ age: { $lte: 25 } });

// In array
const users = await User.find({ age: { $in: [25, 30, 35] } });

// Not in array
const users = await User.find({ age: { $nin: [25, 30, 35] } });
```

**Logical Operators**

```javascript
// AND
const users = await User.find({
  $and: [
    { age: { $gte: 18 } },
    { age: { $lte: 65 } }
  ]
});

// OR
const users = await User.find({
  $or: [
    { age: { $lt: 18 } },
    { age: { $gt: 65 } }
  ]
});

// NOT
const users = await User.find({
  age: { $not: { $gte: 18 } }
});

// NOR
const users = await User.find({
  $nor: [
    { age: { $lt: 18 } },
    { age: { $gt: 65 } }
  ]
});
```

**Element Operators**

```javascript
// Exists
const users = await User.find({ email: { $exists: true } });

// Type
const users = await User.find({ age: { $type: 'number' } });
```

**Array Operators**

```javascript
// All
const users = await User.find({ roles: { $all: ['user', 'admin'] } });

// Size
const users = await User.find({ hobbies: { $size: 3 } });

// Element Match
const users = await User.find({
  'addresses': {
    $elemMatch: {
      city: 'New York',
      zipCode: { $gte: '10000', $lte: '10999' }
    }
  }
});
```

### How do you chain query methods in Mongoose?

**Answer:** Mongoose allows you to chain query methods to build more complex queries:

```javascript
const users = await User.find({ age: { $gte: 18 } })  // Find users 18 or older
  .select('name email -_id')  // Select only name and email fields, exclude _id
  .sort({ name: 1 })  // Sort by name in ascending order
  .skip(10)  // Skip the first 10 results
  .limit(5);  // Limit to 5 results
```

Common chainable methods include:

- **select()**: Specifies which fields to include or exclude
- **sort()**: Specifies the order in which to return results
- **skip()**: Skips a specified number of results
- **limit()**: Limits the number of results
- **populate()**: Populates referenced documents
- **lean()**: Returns plain JavaScript objects instead of Mongoose documents
- **exec()**: Executes the query and returns a Promise

## Complex Queries

### How do you perform complex queries with nested conditions?

**Answer:** You can use MongoDB's query operators to create complex queries with nested conditions:

```javascript
const users = await User.find({
  $and: [
    { age: { $gte: 18 } },
    {
      $or: [
        { role: 'admin' },
        {
          $and: [
            { role: 'user' },
            { verifiedEmail: true }
          ]
        }
      ]
    }
  ]
});
```

This query finds users who are 18 or older AND either have the role 'admin' OR have the role 'user' with a verified email.

### How do you query subdocuments in Mongoose?

**Answer:** You can query subdocuments using dot notation:

```javascript
// Schema with subdocument
const userSchema = new Schema({
  name: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  }
});

// Query subdocument fields
const usersInNewYork = await User.find({ 'address.city': 'New York' });

// Query with multiple conditions on subdocument fields
const usersInNewYorkWithSpecificZip = await User.find({
  'address.city': 'New York',
  'address.zipCode': { $gte: '10000', $lte: '10999' }
});
```

For arrays of subdocuments, you can use the `$elemMatch` operator:

```javascript
// Schema with array of subdocuments
const userSchema = new Schema({
  name: String,
  addresses: [{
    street: String,
    city: String,
    state: String,
    zipCode: String,
    isPrimary: Boolean
  }]
});

// Find users with a primary address in New York
const users = await User.find({
  'addresses': {
    $elemMatch: {
      city: 'New York',
      isPrimary: true
    }
  }
});
```

### How do you perform text search in Mongoose?

**Answer:** To perform text search in Mongoose, you first need to create a text index on the fields you want to search:

```javascript
const productSchema = new Schema({
  name: String,
  description: String,
  tags: [String]
});

// Create a text index on name, description, and tags fields
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);
```

Then you can use the `$text` operator to perform text searches:

```javascript
// Simple text search
const products = await Product.find({ $text: { $search: 'laptop' } });

// Text search with score
const products = await Product.find(
  { $text: { $search: 'laptop' } },
  { score: { $meta: 'textScore' } } // Add score field to results
).sort({ score: { $meta: 'textScore' } }); // Sort by score

// Phrase search
const products = await Product.find({ $text: { $search: '"gaming laptop"' } });

// Search for multiple terms (OR logic)
const products = await Product.find({ $text: { $search: 'laptop gaming' } });

// Exclude terms
const products = await Product.find({ $text: { $search: 'laptop -gaming' } });
```

### How do you perform geospatial queries in Mongoose?

**Answer:** To perform geospatial queries in Mongoose, you first need to define a schema with geospatial data and create a geospatial index:

```javascript
const locationSchema = new Schema({
  name: String,
  location: {
    type: {
      type: String,
      enum: ['Point'], // Only allow 'Point' type
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
});

// Create a 2dsphere index on the location field
locationSchema.index({ location: '2dsphere' });

const Location = mongoose.model('Location', locationSchema);
```

Then you can perform various geospatial queries:

**Find locations near a point**

```javascript
const locations = await Location.find({
  location: {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // [longitude, latitude] of Times Square
      },
      $maxDistance: 1000 // 1000 meters (1 km)
    }
  }
});
```

**Find locations within a specified radius**

```javascript
const locations = await Location.find({
  location: {
    $geoWithin: {
      $centerSphere: [
        [-73.9857, 40.7484], // [longitude, latitude] of Times Square
        1 / 6371 // 1 km radius (radius in radians = distance in km / Earth's radius in km)
      ]
    }
  }
});
```

**Find locations within a polygon**

```javascript
const locations = await Location.find({
  location: {
    $geoWithin: {
      $geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-74.0107, 40.7128], // [longitude, latitude] points forming a polygon
            [-74.0107, 40.7836],
            [-73.9298, 40.7836],
            [-73.9298, 40.7128],
            [-74.0107, 40.7128] // First and last points must be the same to close the polygon
          ]
        ]
      }
    }
  }
});
```

## Populate and References

### What is population in Mongoose?

**Answer:** Population is the process of automatically replacing the specified paths in a document with document(s) from other collection(s). It's similar to a JOIN in SQL databases and is used to reference documents across collections.

### How do you define references between documents in Mongoose?

**Answer:** You can define references between documents using the `ref` option in your schema:

```javascript
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Author schema
const authorSchema = new Schema({
  name: String,
  bio: String
});

const Author = mongoose.model('Author', authorSchema);

// Book schema with a reference to Author
const bookSchema = new Schema({
  title: String,
  // Reference to a single author
  author: {
    type: Schema.Types.ObjectId,
    ref: 'Author' // Reference to the Author model
  },
  // Reference to multiple categories
  categories: [{
    type: Schema.Types.ObjectId,
    ref: 'Category' // Reference to the Category model
  }]
});

const Book = mongoose.model('Book', bookSchema);
```

### How do you populate referenced documents in Mongoose?

**Answer:** You can populate referenced documents using the `populate()` method:

**Basic population**

```javascript
// Populate a single reference
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a').populate('author');
console.log(book.author.name); // Access the populated author's name

// Populate multiple references
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author')
  .populate('categories');
```

**Populate with field selection**

```javascript
// Only populate specific fields from the referenced document
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author', 'name -_id'); // Include name, exclude _id
```

**Populate with query conditions**

```javascript
// Only populate references that match certain conditions
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'categories',
    match: { name: { $in: ['Fiction', 'Fantasy'] } }
  });
```

**Nested population**

```javascript
// Populate nested references
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'author',
    populate: {
      path: 'publisher',
      select: 'name country'
    }
  });
```

### What is the difference between populate() and $lookup?

**Answer:** Both `populate()` and `$lookup` are used to join documents from different collections, but they have some key differences:

**populate()**:
- Is a Mongoose-specific feature (not native to MongoDB)
- Performs multiple queries under the hood (one for the main document and one for each populated field)
- Is more convenient and easier to use with Mongoose models
- Supports nested population, virtual population, and more advanced features
- Better for smaller datasets or when you need the flexibility of Mongoose documents

**$lookup**:
- Is a native MongoDB aggregation pipeline stage
- Performs a single aggregation query that joins collections in the database
- Is more efficient for large datasets as it reduces the number of round trips to the database
- Returns plain JavaScript objects, not Mongoose documents
- Better for complex data transformations when used with other aggregation stages

Example of `$lookup`:

```javascript
const books = await Book.aggregate([
  {
    $lookup: {
      from: 'authors', // The collection to join (must be the actual collection name in MongoDB)
      localField: 'author', // The field from the Book collection
      foreignField: '_id', // The field from the authors collection
      as: 'authorDetails' // The name of the new array field to be added
    }
  }
]);

// The authorDetails will be an array, even for a single author
console.log(books[0].authorDetails[0].name);
```

### How do you use virtual populate in Mongoose?

**Answer:** Virtual populate allows you to populate documents from another collection without storing the reference in the document. This is useful for one-to-many or many-to-many relationships where you don't want to store an array of references.

```javascript
// Author schema
const authorSchema = new Schema({
  name: String,
  bio: String
});

// Define a virtual for books written by this author
authorSchema.virtual('books', {
  ref: 'Book', // The model to use
  localField: '_id', // Find books where `localField`
  foreignField: 'author', // is equal to `foreignField`
  justOne: false // Set to true for one-to-one relationships
});

const Author = mongoose.model('Author', authorSchema);

// Book schema
const bookSchema = new Schema({
  title: String,
  author: {
    type: Schema.Types.ObjectId,
    ref: 'Author'
  }
});

const Book = mongoose.model('Book', bookSchema);

// Usage
const author = await Author.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('books'); // Populate the virtual 'books' field

console.log(author.books); // Array of books by this author
```

## Aggregation Framework

### What is the aggregation framework in Mongoose?

**Answer:** The aggregation framework is a powerful feature in MongoDB that allows you to process data records and return computed results. It's similar to SQL's GROUP BY functionality but much more powerful. Mongoose provides a wrapper around MongoDB's aggregation framework.

The aggregation framework works by processing documents through a pipeline of stages. Each stage transforms the documents as they pass through the pipeline.

### How do you use the aggregation pipeline in Mongoose?

**Answer:** You can use the aggregation pipeline in Mongoose using the `aggregate()` method on a model:

```javascript
const results = await User.aggregate([
  // Stage 1: Filter documents
  { $match: { age: { $gte: 18 } } },
  
  // Stage 2: Group documents
  {
    $group: {
      _id: '$country',
      averageAge: { $avg: '$age' },
      count: { $sum: 1 }
    }
  },
  
  // Stage 3: Sort results
  { $sort: { count: -1 } }
]);
```

### What are the common aggregation pipeline stages?

**Answer:** Some common aggregation pipeline stages include:

1. **$match**: Filters documents to pass only those that match the specified condition(s)
   ```javascript
   { $match: { status: 'active', age: { $gte: 18 } } }
   ```

2. **$group**: Groups documents by a specified expression and applies accumulator expressions
   ```javascript
   {
     $group: {
       _id: '$department',
       totalSalary: { $sum: '$salary' },
       averageAge: { $avg: '$age' },
       count: { $sum: 1 }
     }
   }
   ```

3. **$project**: Reshapes documents by including, excluding, or transforming fields
   ```javascript
   {
     $project: {
       name: 1,
       fullName: { $concat: ['$firstName', ' ', '$lastName'] },
       age: 1,
       _id: 0 // Exclude _id field
     }
   }
   ```

4. **$sort**: Sorts documents by specified fields
   ```javascript
   { $sort: { age: -1, name: 1 } }
   ```

5. **$limit**: Limits the number of documents passed to the next stage
   ```javascript
   { $limit: 10 }
   ```

6. **$skip**: Skips a specified number of documents
   ```javascript
   { $skip: 20 }
   ```

7. **$unwind**: Deconstructs an array field to create a document for each element
   ```javascript
   { $unwind: '$tags' }
   ```

8. **$lookup**: Performs a left outer join with another collection
   ```javascript
   {
     $lookup: {
       from: 'authors',
       localField: 'author',
       foreignField: '_id',
       as: 'authorDetails'
     }
   }
   ```

9. **$addFields**: Adds new fields to documents
   ```javascript
   {
     $addFields: {
       totalPrice: { $multiply: ['$price', '$quantity'] }
     }
   }
   ```

10. **$facet**: Processes multiple aggregation pipelines within a single stage
    ```javascript
    {
      $facet: {
        categorizedByTags: [
          { $unwind: '$tags' },
          { $sortByCount: '$tags' }
        ],
        categorizedByPrice: [
          { $match: { price: { $exists: true } } },
          {
            $bucket: {
              groupBy: '$price',
              boundaries: [0, 50, 100, 150, 200],
              default: 'Other',
              output: { count: { $sum: 1 } }
            }
          }
        ]
      }
    }
    ```

### How do you perform complex aggregations with multiple stages?

**Answer:** You can chain multiple stages in the aggregation pipeline to perform complex data transformations:

**Example 1: Sales Analysis**

```javascript
const salesAnalysis = await Order.aggregate([
  // Stage 1: Match orders from the last 30 days
  {
    $match: {
      orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Stage 2: Unwind the items array to create a document for each item
  { $unwind: '$items' },
  
  // Stage 3: Group by product category and calculate statistics
  {
    $group: {
      _id: '$items.category',
      totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      averagePrice: { $avg: '$items.price' },
      itemsSold: { $sum: '$items.quantity' },
      orderCount: { $sum: 1 }
    }
  },
  
  // Stage 4: Add a field for average order value
  {
    $addFields: {
      averageOrderValue: { $divide: ['$totalSales', '$orderCount'] }
    }
  },
  
  // Stage 5: Sort by total sales in descending order
  { $sort: { totalSales: -1 } }
]);
```

**Example 2: User Activity Report with Lookup**

```javascript
const userActivityReport = await User.aggregate([
  // Stage 1: Match active users
  { $match: { status: 'active' } },
  
  // Stage 2: Lookup user's posts
  {
    $lookup: {
      from: 'posts',
      localField: '_id',
      foreignField: 'author',
      as: 'posts'
    }
  },
  
  // Stage 3: Lookup user's comments
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'author',
      as: 'comments'
    }
  },
  
  // Stage 4: Project relevant fields and calculate metrics
  {
    $project: {
      name: 1,
      email: 1,
      postCount: { $size: '$posts' },
      commentCount: { $size: '$comments' },
      lastPostDate: { $max: '$posts.createdAt' },
      lastCommentDate: { $max: '$comments.createdAt' },
      // Calculate engagement score (example formula)
      engagementScore: {
        $add: [
          { $multiply: [{ $size: '$posts' }, 10] }, // Each post is worth 10 points
          { $size: '$comments' } // Each comment is worth 1 point
        ]
      }
    }
  },
  
  // Stage 5: Sort by engagement score in descending order
  { $sort: { engagementScore: -1 } },
  
  // Stage 6: Limit to top 100 users
  { $limit: 100 }
]);
```

## Performance Optimization

### How do you optimize Mongoose queries for performance?

**Answer:** Here are several strategies to optimize Mongoose queries for better performance:

1. **Use Indexes**: Create indexes for fields that are frequently queried, sorted, or used in aggregations.
   ```javascript
   // Create a single field index
   userSchema.index({ email: 1 });
   
   // Create a compound index
   userSchema.index({ firstName: 1, lastName: 1 });
   
   // Create a text index
   userSchema.index({ description: 'text' });
   ```

2. **Select Only Required Fields**: Use projection to retrieve only the fields you need.
   ```javascript
   const users = await User.find({}, 'name email'); // Only select name and email fields
   ```

3. **Use Lean Queries**: When you don't need Mongoose document features (like middleware, virtuals, etc.), use lean queries to get plain JavaScript objects.
   ```javascript
   const users = await User.find().lean();
   ```

4. **Limit Results**: Use `limit()` to restrict the number of documents returned.
   ```javascript
   const users = await User.find().limit(10);
   ```

5. **Use Pagination**: Implement pagination to avoid retrieving large result sets at once.
   ```javascript
   const page = 2;
   const limit = 20;
   const users = await User.find()
     .skip((page - 1) * limit)
     .limit(limit);
   ```

6. **Avoid Deep Population**: Deeply nested populations can lead to performance issues. Consider restructuring your data or using aggregation instead.

7. **Use Aggregation for Complex Queries**: For complex data transformations, use the aggregation framework instead of multiple separate queries.

8. **Batch Operations**: Use `insertMany()`, `updateMany()`, or `deleteMany()` for batch operations instead of performing multiple individual operations.

9. **Use Query Caching**: Implement caching for frequently accessed, relatively static data.

10. **Monitor and Analyze Queries**: Use MongoDB's explain() method to analyze query performance.
    ```javascript
    const result = await User.find({ age: { $gte: 18 } }).explain('executionStats');
    console.log(result);
    ```

### What are indexes in Mongoose and how do you use them?

**Answer:** Indexes in Mongoose (and MongoDB) are special data structures that store a small portion of the collection's data in an easy-to-traverse form. They improve the speed of search operations by allowing MongoDB to avoid scanning the entire collection.

**Creating Indexes**

```javascript
// Single field index
userSchema.index({ email: 1 }); // 1 for ascending, -1 for descending

// Compound index
userSchema.index({ firstName: 1, lastName: 1 });

// Unique index
userSchema.index({ email: 1 }, { unique: true });

// Text index
userSchema.index({ title: 'text', description: 'text' });

// Geospatial index
locationSchema.index({ location: '2dsphere' });

// TTL (Time-To-Live) index
sessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 }); // Expire after 1 hour

// Sparse index (only index documents that have the indexed field)
userSchema.index({ verificationToken: 1 }, { sparse: true });

// Partial index (only index documents that match a filter expression)
userSchema.index(
  { email: 1 },
  { partialFilterExpression: { status: 'active' } }
);
```

**Managing Indexes**

```javascript
// Create all defined indexes
await User.createIndexes();

// List all indexes
const indexes = await User.collection.getIndexes();
console.log(indexes);

// Drop a specific index
await User.collection.dropIndex('email_1');

// Drop all indexes except _id
await User.collection.dropIndexes();
```

### How do you handle large result sets in Mongoose?

**Answer:** When dealing with large result sets in Mongoose, you can use several approaches:

1. **Pagination**: Implement pagination to retrieve data in smaller chunks.
   ```javascript
   const page = req.query.page || 1;
   const limit = req.query.limit || 10;
   const skip = (page - 1) * limit;
   
   const users = await User.find()
     .skip(skip)
     .limit(limit);
   
   const totalUsers = await User.countDocuments();
   const totalPages = Math.ceil(totalUsers / limit);
   ```

2. **Cursors**: Use cursors for streaming large result sets.
   ```javascript
   const cursor = User.find().cursor();
   
   // Process documents one at a time
   for (let user = await cursor.next(); user != null; user = await cursor.next()) {
     console.log(user.name);
   }
   
   // Or use eachAsync for batch processing
   await User.find().cursor().eachAsync(async (user) => {
     console.log(user.name);
   }, { batchSize: 100 });
   ```

3. **Aggregation with Batch Processing**: Use aggregation with `$limit` and `$skip` for batch processing.
   ```javascript
   const batchSize = 1000;
   let skip = 0;
   let hasMore = true;
   
   while (hasMore) {
     const batch = await User.aggregate([
       { $skip: skip },
       { $limit: batchSize }
     ]);
     
     if (batch.length === 0) {
       hasMore = false;
     } else {
       // Process batch
       for (const user of batch) {
         // Process each user
       }
       
       skip += batchSize;
     }
   }
   ```

4. **Lean Queries**: Use lean queries to reduce memory usage.
   ```javascript
   const users = await User.find().lean();
   ```

5. **Field Projection**: Only select the fields you need.
   ```javascript
   const users = await User.find({}, 'name email');
   ```

6. **Streaming to Files**: For very large datasets, stream the results to a file.
   ```javascript
   const fs = require('fs');
   const writeStream = fs.createWriteStream('users.json');
   
   const cursor = User.find().cursor();
   
   writeStream.write('[');
   let isFirst = true;
   
   await cursor.eachAsync(async (user) => {
     const userJson = JSON.stringify(user);
     if (!isFirst) {
       writeStream.write(',');
     } else {
       isFirst = false;
     }
     writeStream.write(userJson);
   });
   
   writeStream.write(']');
   writeStream.end();
   ```

## Best Practices

### What are some best practices for using Mongoose?

**Answer:** Here are some best practices for using Mongoose effectively:

1. **Schema Design**:
   - Keep schemas simple and focused on a single entity
   - Use subdocuments for closely related data
   - Use references for loosely related data
   - Consider denormalization for frequently accessed data

2. **Validation**:
   - Always validate data at the schema level
   - Use custom validators for complex validation rules
   - Set `runValidators: true` when updating documents

3. **Error Handling**:
   - Always use try-catch blocks with async/await
   - Handle validation errors separately from other errors
   - Implement global error handling middleware in Express

4. **Performance**:
   - Create indexes for frequently queried fields
   - Use lean queries when you don't need Mongoose document features
   - Implement pagination for large collections
   - Use projection to select only required fields

5. **Security**:
   - Never store sensitive data in plain text
   - Use middleware to hash passwords before saving
   - Implement access control at the application level
   - Sanitize user inputs to prevent NoSQL injection

6. **Code Organization**:
   - Separate schema definitions, models, and business logic
   - Use middleware for cross-cutting concerns
   - Create reusable query helpers and static methods

7. **Connection Management**:
   - Reuse the mongoose connection throughout your application
   - Handle connection errors gracefully
   - Set appropriate connection pool size

8. **Testing**:
   - Use a separate test database
   - Mock the database for unit tests
   - Create helper functions for test data setup and teardown

### What are common mistakes to avoid when using Mongoose?

**Answer:** Here are some common mistakes to avoid when using Mongoose:

1. **Not Handling Promises Properly**:
   - Always use async/await or .then().catch() with Mongoose operations
   - Don't forget to await when using async functions

2. **Forgetting to Create Indexes**:
   - Create indexes for fields used in queries, especially for large collections
   - Remember that indexes have overhead for write operations

3. **Misusing Middleware**:
   - Using the wrong middleware type (document vs. query)
   - Not calling next() in middleware
   - Using arrow functions in middleware (loses 'this' context)

4. **Inefficient Queries**:
   - Not using projection to limit returned fields
   - Not using pagination for large result sets
   - Using multiple queries when aggregation would be more efficient

5. **Schema Design Issues**:
   - Over-nesting documents (MongoDB has a 100-level nesting limit)
   - Creating too many references (leads to many queries)
   - Not considering document growth when using arrays

6. **Validation Mistakes**:
   - Not enabling validation on update operations
   - Not handling validation errors properly
   - Relying solely on Mongoose validation for security

7. **Connection Management**:
   - Creating multiple connections unnecessarily
   - Not handling connection errors
   - Not closing connections when the application shuts down

8. **Memory Leaks**:
   - Not using lean() for read-only operations
   - Loading large result sets into memory
   - Not implementing pagination

9. **Synchronous Operations**:
   - Using synchronous methods that block the event loop
   - Not understanding the asynchronous nature of Mongoose operations

10. **Security Issues**:
    - Not sanitizing user inputs
    - Storing sensitive data in plain text
    - Not implementing proper access control

### How do you handle transactions in Mongoose?

**Answer:** MongoDB supports multi-document transactions starting from version 4.0 for replica sets and version 4.2 for sharded clusters. Mongoose provides a wrapper around MongoDB's transaction API.

**Basic Transaction Example**

```javascript
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Perform operations within the transaction
  const result1 = await Model1.create([{ name: 'Document 1' }], { session });
  const result2 = await Model2.create([{ name: 'Document 2', ref: result1[0]._id }], { session });
  
  // Commit the transaction
  await session.commitTransaction();
  console.log('Transaction committed successfully');
} catch (error) {
  // Abort the transaction on error
  await session.abortTransaction();
  console.error('Transaction aborted:', error);
} finally {
  // End the session
  session.endSession();
}
```

**Transaction with Callback API**

```javascript
const session = await mongoose.startSession();

const transactionResults = await session.withTransaction(async () => {
  const result1 = await Model1.create([{ name: 'Document 1' }], { session });
  const result2 = await Model2.create([{ name: 'Document 2', ref: result1[0]._id }], { session });
  return { result1, result2 };
});

// If the transaction was aborted, transactionResults will be null
if (transactionResults) {
  console.log('Transaction committed successfully');
} else {
  console.log('Transaction was aborted');
}

session.endSession();
```

**Transaction with a Utility Function**

```javascript
async function executeTransaction(transactionFunction) {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const result = await transactionFunction(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

// Usage
try {
  const result = await executeTransaction(async (session) => {
    const user = await User.create([{ name: 'John' }], { session });
    const account = await Account.create([{ owner: user[0]._id, balance: 100 }], { session });
    return { user, account };
  });
  console.log('Transaction successful:', result);
} catch (error) {
  console.error('Transaction failed:', error);
}
```

**Important Notes About Transactions**

1. All operations in a transaction must use the same session.
2. Transactions have a default timeout of 60 seconds.
3. Transactions add overhead, so use them only when necessary.
4. Not all MongoDB deployments support transactions (e.g., standalone servers).
5. Some operations are not allowed in transactions (e.g., creating collections or indexes).

## 30-Day Learning Plan

Here's a 30-day learning plan to master Mongoose:

### Week 1: Fundamentals

**Day 1: Introduction to Mongoose**
- Install MongoDB and Mongoose
- Set up a basic Node.js project with Mongoose
- Learn about connecting to MongoDB
- Understand the difference between MongoDB and Mongoose

**Day 2: Schemas and Models**
- Learn how to define schemas
- Understand schema types and options
- Create models from schemas
- Practice creating different schemas

**Day 3: CRUD Operations - Create**
- Learn different ways to create documents
- Understand the Model.create() method
- Practice creating single and multiple documents
- Handle creation errors

**Day 4: CRUD Operations - Read**
- Learn different query methods (find, findOne, findById)
- Understand query operators
- Practice querying with different conditions
- Learn about projections and field selection

**Day 5: CRUD Operations - Update**
- Learn different update methods (updateOne, updateMany, findByIdAndUpdate)
- Understand update operators
- Practice updating documents
- Learn about the options for update methods

**Day 6: CRUD Operations - Delete**
- Learn different delete methods (deleteOne, deleteMany, findByIdAndDelete)
- Understand the differences between delete methods
- Practice deleting documents
- Learn about soft deletes vs. hard deletes

**Day 7: Practice and Review**
- Build a small CRUD application
- Review the concepts learned in Week 1
- Solve practice problems
- Prepare for Week 2

### Week 2: Advanced Features

**Day 8: Validation**
- Learn about built-in validators
- Create custom validators
- Handle validation errors
- Practice implementing complex validation rules

**Day 9: Middleware**
- Understand pre and post hooks
- Learn about document middleware
- Learn about query middleware
- Practice implementing middleware for common use cases

**Day 10: Virtuals and Methods**
- Learn about virtual properties
- Create instance methods
- Create static methods
- Practice implementing virtuals and methods

**Day 11: Population - Basics**
- Understand references between documents
- Learn how to define references
- Use populate() to fetch referenced documents
- Practice basic population

**Day 12: Population - Advanced**
- Learn about nested population
- Use virtual population
- Understand population options
- Practice advanced population techniques

**Day 13: Querying - Advanced**
- Learn about query chaining
- Use query helpers
- Understand query execution
- Practice building complex queries

**Day 14: Practice and Review**
- Build an application with advanced Mongoose features
- Review the concepts learned in Week 2
- Solve practice problems
- Prepare for Week 3

### Week 3: Complex Queries and Performance

**Day 15: Aggregation Framework - Basics**
- Understand the aggregation pipeline
- Learn about common aggregation stages
- Practice basic aggregation queries
- Compare aggregation with regular queries

**Day 16: Aggregation Framework - Advanced**
- Learn about advanced aggregation stages
- Use $lookup for joins
- Implement complex data transformations
- Practice advanced aggregation queries

**Day 17: Geospatial Queries**
- Understand geospatial data in MongoDB
- Learn about geospatial indexes
- Implement queries for finding nearby locations
- Practice geospatial queries

**Day 18: Text Search**
- Learn about text indexes
- Implement full-text search
- Understand text search options
- Practice text search queries

**Day 19: Performance Optimization**
- Learn about indexes in MongoDB
- Understand query performance
- Use explain() to analyze queries
- Practice optimizing queries

**Day 20: Transactions**
- Understand transactions in MongoDB
- Learn how to implement transactions in Mongoose
- Practice using transactions for multi-document operations
- Handle transaction errors

**Day 21: Practice and Review**
- Build an application with complex queries and optimizations
- Review the concepts learned in Week 3
- Solve practice problems
- Prepare for Week 4

### Week 4: Real-world Applications and Best Practices

**Day 22: Schema Design Patterns**
- Learn about common schema design patterns
- Understand when to embed vs. reference
- Practice designing schemas for different use cases
- Implement schema versioning

**Day 23: Error Handling and Validation**
- Implement comprehensive error handling
- Create custom error classes
- Implement advanced validation
- Practice handling different types of errors

**Day 24: Authentication and Authorization**
- Implement user authentication with Mongoose
- Create user roles and permissions
- Secure API endpoints
- Practice implementing authentication flows

**Day 25: Pagination and Filtering**
- Implement pagination for large collections
- Create advanced filtering options
- Optimize queries for pagination
- Practice implementing search and filter functionality

**Day 26: Caching and Performance**
- Implement caching strategies
- Use lean queries for performance
- Optimize for read-heavy workloads
- Practice implementing caching

**Day 27: Testing Mongoose Applications**
- Set up a testing environment
- Write unit tests for models
- Create integration tests for database operations
- Practice test-driven development

**Day 28: Deployment and Production Considerations**
- Configure Mongoose for production
- Implement connection pooling
- Handle connection errors
- Practice deploying a Mongoose application

**Day 29: Advanced Topics**
- Learn about change streams
- Implement data migration strategies
- Understand sharding and replication
- Explore Mongoose plugins

**Day 30: Final Project and Review**
- Build a comprehensive application using all learned concepts
- Review the entire 30-day journey
- Identify areas for further learning
- Celebrate your achievement!

## Practice Questions and Answers

### Basic Questions

**Question 1: What is Mongoose and why would you use it instead of the native MongoDB driver?**

**Answer:** Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a schema-based solution to model application data and includes built-in type casting, validation, query building, business logic hooks, and more.

Reasons to use Mongoose over the native MongoDB driver:
1. Schema definition and validation
2. Middleware (pre/post hooks)
3. Built-in type casting
4. Population (references between documents)
5. Query building with a chainable API
6. Business logic methods on models
7. Plugins for common patterns

**Question 2: How do you define a schema in Mongoose?**

**Answer:** A schema in Mongoose is defined using the Schema constructor from the mongoose package:

```javascript
const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  age: {
    type: Number,
    min: 18,
    max: 100
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  tags: [String],
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
  collection: 'users' // Specify collection name (optional)
});

const User = mongoose.model('User', userSchema);
```

**Question 3: How do you create a new document in Mongoose?**

**Answer:** There are several ways to create a new document in Mongoose:

**Method 1: Using the Model constructor and save()**
```javascript
const User = mongoose.model('User', userSchema);

// Create a new user instance
const user = new User({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30
});

// Save the user to the database
try {
  const savedUser = await user.save();
  console.log('User saved:', savedUser);
} catch (err) {
  console.error('Error saving user:', err);
}
```

**Method 2: Using Model.create()**
```javascript
try {
  const user = await User.create({
    name: 'Jane Smith',
    email: 'jane@example.com',
    age: 25
  });
  console.log('User created:', user);
} catch (err) {
  console.error('Error creating user:', err);
}
```

**Method 3: Using Model.insertMany() for multiple documents**
```javascript
try {
  const users = await User.insertMany([
    { name: 'Alice', email: 'alice@example.com', age: 28 },
    { name: 'Bob', email: 'bob@example.com', age: 32 }
  ]);
  console.log('Users created:', users);
} catch (err) {
  console.error('Error creating users:', err);
}
```

**Question 4: How do you find documents in Mongoose?**

**Answer:** Mongoose provides several methods to find documents:

```javascript
// Find all documents in a collection
const users = await User.find();

// Find documents that match specific criteria
const adultUsers = await User.find({ age: { $gte: 18 } });

// Find a single document
const user = await User.findOne({ email: 'john@example.com' });

// Find a document by its ID
const user = await User.findById('60a1e7f32d1b8c2d9c5e7e1a');

// Find with projection (selecting specific fields)
const users = await User.find({}, 'name email -_id'); // Include name and email, exclude _id

// Find with sorting
const users = await User.find().sort({ age: -1 }); // Sort by age in descending order

// Find with pagination
const page = 2;
const limit = 10;
const users = await User.find()
  .skip((page - 1) * limit)
  .limit(limit);
```

### Intermediate Questions

**Question 5: How do you implement validation in Mongoose schemas?**

**Answer:** Mongoose provides several built-in validators and allows for custom validation:

```javascript
const productSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    enum: {
      values: ['electronics', 'clothing', 'food', 'books'],
      message: '{VALUE} is not a supported category'
    }
  },
  email: {
    type: String,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: props => `${props.value} is not a valid email address!`
    }
  },
  inStock: {
    type: Boolean,
    default: true
  }
});
```

To handle validation errors:

```javascript
try {
  const product = new Product({ name: '', price: -10 }); // Invalid data
  await product.save();
} catch (err) {
  if (err.name === 'ValidationError') {
    // Handle validation errors
    for (const field in err.errors) {
      console.log(`${field}: ${err.errors[field].message}`);
    }
  } else {
    // Handle other errors
    console.error('Error:', err);
  }
}
```

**Question 6: How do you implement middleware (pre/post hooks) in Mongoose?**

**Answer:** Mongoose middleware (pre/post hooks) allows you to execute code before or after certain operations:

```javascript
// Pre-save hook for password hashing
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash the password with a salt of 10 rounds
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Post-save hook for logging
userSchema.post('save', function(doc, next) {
  console.log(`User ${doc.name} has been saved`);
  next();
});

// Pre-find hook to exclude inactive users
userSchema.pre('find', function() {
  this.find({ isActive: { $ne: false } });
});

// Pre-remove hook to handle cascading deletes
userSchema.pre('remove', async function(next) {
  try {
    // Remove all posts by this user
    await this.model('Post').deleteMany({ author: this._id });
    next();
  } catch (err) {
    next(err);
  }
});
```

**Question 7: How do you implement population in Mongoose?**

**Answer:** Population is used to reference documents in other collections:

```javascript
// Define schemas with references
const authorSchema = new Schema({
  name: String,
  bio: String
});

const bookSchema = new Schema({
  title: String,
  author: {
    type: Schema.Types.ObjectId,
    ref: 'Author' // Reference to the Author model
  },
  categories: [{
    type: Schema.Types.ObjectId,
    ref: 'Category'
  }]
});

const Author = mongoose.model('Author', authorSchema);
const Book = mongoose.model('Book', bookSchema);

// Basic population
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a').populate('author');
console.log(book.author.name);

// Populate multiple paths
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author')
  .populate('categories');

// Populate with field selection
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author', 'name -_id'); // Include name, exclude _id

// Populate with query conditions
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'categories',
    match: { name: { $in: ['Fiction', 'Fantasy'] } }
  });

// Nested population
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'author',
    populate: {
      path: 'publisher',
      select: 'name country'
    }
  });
```

### Advanced Questions

**Question 8: How do you perform complex queries with the aggregation framework in Mongoose?**

**Answer:** The aggregation framework allows for complex data processing and transformation:

```javascript
const salesAnalysis = await Order.aggregate([
  // Stage 1: Match orders from the last 30 days
  {
    $match: {
      orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Stage 2: Unwind the items array to create a document for each item
  { $unwind: '$items' },
  
  // Stage 3: Group by product category and calculate statistics
  {
    $group: {
      _id: '$items.category',
      totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      averagePrice: { $avg: '$items.price' },
      itemsSold: { $sum: '$items.quantity' },
      orderCount: { $sum: 1 }
    }
  },
  
  // Stage 4: Add a field for average order value
  {
    $addFields: {
      averageOrderValue: { $divide: ['$totalSales', '$orderCount'] }
    }
  },
  
  // Stage 5: Sort by total sales in descending order
  { $sort: { totalSales: -1 } }
]);
```

**Example: Finding users with their posts and comments count**

```javascript
const userActivity = await User.aggregate([
  // Match active users
  { $match: { isActive: true } },
  
  // Lookup posts collection
  {
    $lookup: {
      from: 'posts',
      localField: '_id',
      foreignField: 'author',
      as: 'posts'
    }
  },
  
  // Lookup comments collection
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'author',
      as: 'comments'
    }
  },
  
  // Add fields for post and comment counts
  {
    $addFields: {
      postCount: { $size: '$posts' },
      commentCount: { $size: '$comments' }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      email: 1,
      postCount: 1,
      commentCount: 1
    }
  },
  
  // Sort by post count in descending order
  { $sort: { postCount: -1 } }
]);
```

**Question 9: How do you implement transactions in Mongoose?**

**Answer:** Transactions in Mongoose allow for atomic operations across multiple documents:

```javascript
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Perform operations within the transaction
  const user = await User.create([{
    name: 'John Doe',
    email: 'john@example.com',
    balance: 1000
  }], { session });
  
  const account = await Account.create([{
    owner: user[0]._id,
    accountNumber: '123456789',
    balance: 500
  }], { session });
  
  // Update user's account reference
  await User.updateOne(
    { _id: user[0]._id },
    { $set: { account: account[0]._id } },
    { session }
  );
  
  // Commit the transaction
  await session.commitTransaction();
  console.log('Transaction committed successfully');
} catch (error) {
  // Abort the transaction on error
  await session.abortTransaction();
  console.error('Transaction aborted:', error);
} finally {
  // End the session
  session.endSession();
}
```

**Question 10: How do you optimize Mongoose queries for performance?**

**Answer:** Several strategies can be used to optimize Mongoose queries:

1. **Create indexes for frequently queried fields**:
   ```javascript
   userSchema.index({ email: 1 }); // Single field index
   userSchema.index({ firstName: 1, lastName: 1 }); // Compound index
   ```

2. **Use lean queries for read-only operations**:
   ```javascript
   const users = await User.find().lean(); // Returns plain JavaScript objects
   ```

3. **Select only required fields**:
   ```javascript
   const users = await User.find({}, 'name email'); // Only select name and email
   ```

4. **Use pagination**:
   ```javascript
   const users = await User.find()
     .skip((page - 1) * limit)
     .limit(limit);
   ```

5. **Use explain() to analyze query performance**:
   ```javascript
   const result = await User.find({ age: { $gte: 18 } }).explain('executionStats');
   console.log(result);
   ```

6. **Avoid deep population**:
   ```javascript
   // Instead of deep population
   const user = await User.findById(id)
     .populate({
       path: 'posts',
       populate: {
         path: 'comments',
         populate: {
           path: 'author'
         }
       }
     });
   
   // Use multiple targeted queries or aggregation
   const user = await User.findById(id);
   const posts = await Post.find({ author: id });
   const postIds = posts.map(post => post._id);
   const comments = await Comment.find({ post: { $in: postIds } })
     .populate('author');
   ```

### Complex Query Examples

**Example 1: Finding users with their posts and calculating engagement metrics**

```javascript
const userEngagement = await User.aggregate([
  // Match active users
  { $match: { isActive: true } },
  
  // Lookup posts collection
  {
    $lookup: {
      from: 'posts',
      localField: '_id',
      foreignField: 'author',
      as: 'posts'
    }
  },
  
  // Lookup comments collection
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'author',
      as: 'comments'
    }
  },
  
  // Lookup likes collection
  {
    $lookup: {
      from: 'likes',
      localField: '_id',
      foreignField: 'user',
      as: 'likes'
    }
  },
  
  // Add fields for metrics
  {
    $addFields: {
      postCount: { $size: '$posts' },
      commentCount: { $size: '$comments' },
      likeCount: { $size: '$likes' },
      // Calculate engagement score
      engagementScore: {
        $add: [
          { $multiply: [{ $size: '$posts' }, 10] }, // Each post is worth 10 points
          { $multiply: [{ $size: '$comments' }, 5] }, // Each comment is worth 5 points
          { $size: '$likes' } // Each like is worth 1 point
        ]
      },
      // Calculate last activity date
      lastActivityDate: {
        $max: [
          { $max: '$posts.createdAt' },
          { $max: '$comments.createdAt' },
          { $max: '$likes.createdAt' }
        ]
      }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      email: 1,
      postCount: 1,
      commentCount: 1,
      likeCount: 1,
      engagementScore: 1,
      lastActivityDate: 1,
      daysSinceLastActivity: {
        $ceil: {
          $divide: [
            { $subtract: [new Date(), '$lastActivityDate'] },
            1000 * 60 * 60 * 24 // Convert milliseconds to days
          ]
        }
      }
    }
  },
  
  // Sort by engagement score in descending order
  { $sort: { engagementScore: -1 } }
]);
```

**Example 2: Finding products with their reviews and calculating average ratings**

```javascript
const productRatings = await Product.aggregate([
  // Lookup reviews collection
  {
    $lookup: {
      from: 'reviews',
      localField: '_id',
      foreignField: 'product',
      as: 'reviews'
    }
  },
  
  // Add fields for metrics
  {
    $addFields: {
      reviewCount: { $size: '$reviews' },
      averageRating: {
        $cond: [
          { $eq: [{ $size: '$reviews' }, 0] },
          0, // If no reviews, set average rating to 0
          { $avg: '$reviews.rating' } // Otherwise, calculate average rating
        ]
      }
    }
  },
  
  // Add field for rating distribution
  {
    $addFields: {
      ratingDistribution: {
        1: {
          $size: {
            $filter: {
              input: '$reviews',
              as: 'review',
              cond: { $eq: ['$$review.rating', 1] }
            }
          }
        },
        2: {
          $size: {
            $filter: {
              input: '$reviews',
              as: 'review',
              cond: { $eq: ['$$review.rating', 2] }
            }
          }
        },
        3: {
          $size: {
            $filter: {
              input: '$reviews',
              as: 'review',
              cond: { $eq: ['$$review.rating', 3] }
            }
          }
        },
        4: {
          $size: {
            $filter: {
              input: '$reviews',
              as: 'review',
              cond: { $eq: ['$$review.rating', 4] }
            }
          }
        },
        5: {
          $size: {
            $filter: {
              input: '$reviews',
              as: 'review',
              cond: { $eq: ['$$review.rating', 5] }
            }
          }
        }
      }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      price: 1,
      category: 1,
      reviewCount: 1,
      averageRating: 1,
      ratingDistribution: 1
    }
  },
  
  // Sort by average rating in descending order
  { $sort: { averageRating: -1 } }
]);
```

**Example 3: Geospatial Queries in Mongoose**

```javascript
// Define a schema with geospatial index
const storeSchema = new Schema({
  name: String,
  location: {
    type: {
      type: String,
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  category: String,
  openingHours: String
});

// Add a 2dsphere index for geospatial queries
storeSchema.index({ location: '2dsphere' });

const Store = mongoose.model('Store', storeSchema);

// Find stores within 5km of a specific location
const nearbyStores = await Store.find({
  location: {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // Times Square, NY
      },
      $maxDistance: 5000 // 5km in meters
    }
  }
});

// Find stores within a specific area (polygon)
const storesInArea = await Store.find({
  location: {
    $geoWithin: {
      $geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-74.0107, 40.7136], // Battery Park
            [-73.9653, 40.7136], // East Village
            [-73.9653, 40.7469], // Midtown East
            [-74.0107, 40.7469], // Midtown West
            [-74.0107, 40.7136]  // Back to Battery Park
          ]
        ]
      }
    }
  }
});

// Aggregate stores by distance and category
const storesByDistance = await Store.aggregate([
  {
    $geoNear: {
      near: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // Times Square, NY
      },
      distanceField: 'distance', // Adds a distance field to each document
      maxDistance: 10000, // 10km in meters
      spherical: true,
      query: { category: 'Restaurant' } // Additional query filter
    }
  },
  {
    $group: {
      _id: {
        // Group by distance ranges
        range: {
          $switch: {
            branches: [
              { case: { $lt: ['$distance', 1000] }, then: 'Under 1km' },
              { case: { $lt: ['$distance', 2000] }, then: '1-2km' },
              { case: { $lt: ['$distance', 5000] }, then: '2-5km' }
            ],
            default: 'Over 5km'
          }
        }
      },
      count: { $sum: 1 },
      stores: { $push: { name: '$name', distance: '$distance' } }
    }
  },
  { $sort: { '_id.range': 1 } }
]);
```

**Example 4: Text Search in Mongoose**

```javascript
// Define a schema with text index
const articleSchema = new Schema({
  title: String,
  content: String,
  tags: [String],
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create a text index on title and content fields
articleSchema.index({ title: 'text', content: 'text' });

const Article = mongoose.model('Article', articleSchema);

// Basic text search
const articles = await Article.find(
  { $text: { $search: 'mongodb mongoose tutorial' } },
  { score: { $meta: 'textScore' } } // Add text score to results
).sort({ score: { $meta: 'textScore' } }); // Sort by relevance

// Text search with additional filters
const filteredArticles = await Article.find({
  $text: { $search: 'mongodb mongoose tutorial' },
  createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
});

// Text search with aggregation
const articleAnalysis = await Article.aggregate([
  // Match articles containing specific terms
  {
    $match: {
      $text: { $search: 'mongodb mongoose tutorial' }
    }
  },
  // Add text score
  {
    $addFields: {
      score: { $meta: 'textScore' }
    }
  },
  // Filter by minimum score
  {
    $match: {
      score: { $gt: 1.0 }
    }
  },
  // Lookup authors
  {
    $lookup: {
      from: 'users',
      localField: 'author',
      foreignField: '_id',
      as: 'authorInfo'
    }
  },
  // Unwind author array
  {
    $unwind: '$authorInfo'
  },
  // Group by author
  {
    $group: {
      _id: '$authorInfo._id',
      authorName: { $first: '$authorInfo.name' },
      articleCount: { $sum: 1 },
      averageScore: { $avg: '$score' },
      articles: {
        $push: {
          title: '$title',
          score: '$score',
          createdAt: '$createdAt'
        }
      }
    }
  },
  // Sort by average score
  {
    $sort: { averageScore: -1 }
  }
]);
```

**Question 11: How do you handle schema relationships in Mongoose?**

**Answer:** Mongoose provides several ways to handle relationships between documents:

1. **References (Normalization)**:
   ```javascript
   // User schema with posts as references
   const userSchema = new Schema({
     name: String,
     email: String,
     posts: [{
       type: Schema.Types.ObjectId,
       ref: 'Post'
     }]
   });
   
   // Post schema with user as reference
   const postSchema = new Schema({
     title: String,
     content: String,
     author: {
       type: Schema.Types.ObjectId,
       ref: 'User'
     }
   });
   ```

2. **Embedded Documents (Denormalization)**:
   ```javascript
   // Comment schema (to be embedded)
   const commentSchema = new Schema({
     text: String,
     author: String,
     createdAt: {
       type: Date,
       default: Date.now
     }
   });
   
   // Post schema with embedded comments
   const postSchema = new Schema({
     title: String,
     content: String,
     comments: [commentSchema]
   });
   ```

3. **Hybrid Approach**:
   ```javascript
   // User schema with basic info
   const userSchema = new Schema({
     name: String,
     email: String
   });
   
   // Post schema with embedded author info and comment references
   const postSchema = new Schema({
     title: String,
     content: String,
     author: {
       id: {
         type: Schema.Types.ObjectId,
         ref: 'User'
       },
       name: String // Denormalized for quick access
     },
     comments: [{
       type: Schema.Types.ObjectId,
       ref: 'Comment'
     }]
   });
   ```

4. **Subdocument Arrays**:
   ```javascript
   const childSchema = new Schema({
     name: String,
     age: Number
   });
   
   const parentSchema = new Schema({
     name: String,
     children: [childSchema]
   });
   
   // Working with subdocuments
   const Parent = mongoose.model('Parent', parentSchema);
   const parent = new Parent({ name: 'John' });
   
   // Add a child
   parent.children.push({ name: 'Emma', age: 5 });
   await parent.save();
   
   // Find a specific subdocument
   const child = parent.children.id('subdocument_id');
   
   // Update a subdocument
   parent.children[0].name = 'Updated Name';
   await parent.save();
   ```

**Question 12: How do you implement pagination in Mongoose?**

**Answer:** Pagination can be implemented using `skip` and `limit`:

```javascript
// Basic pagination
async function getUsers(page = 1, limit = 10) {
  try {
    // Execute query with page and limit values
    const users = await User.find()
      .skip((page - 1) * limit)
      .limit(limit);
    
    // Get total documents count
    const count = await User.countDocuments();
    
    // Return response with pagination info
    return {
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalItems: count
    };
  } catch (err) {
    console.error('Error in pagination:', err);
    throw err;
  }
}

// Advanced pagination with filters and sorting
async function getFilteredUsers({
  page = 1,
  limit = 10,
  sortBy = 'createdAt',
  sortOrder = 'desc',
  filters = {}
}) {
  try {
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // Execute query with pagination, sorting and filters
    const users = await User.find(filters)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);
    
    // Get filtered count
    const count = await User.countDocuments(filters);
    
    return {
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalItems: count
    };
  } catch (err) {
    console.error('Error in filtered pagination:', err);
    throw err;
  }
}
```

**Question 13: How do you handle errors in Mongoose?**

**Answer:** Mongoose provides several ways to handle errors:

```javascript
// Using try/catch with async/await
async function createUser(userData) {
  try {
    const user = new User(userData);
    await user.save();
    return user;
  } catch (err) {
    // Handle different types of errors
    if (err.name === 'ValidationError') {
      // Handle validation errors
      const errors = {};
      for (const field in err.errors) {
        errors[field] = err.errors[field].message;
      }
      throw new Error(`Validation failed: ${JSON.stringify(errors)}`);
    } else if (err.code === 11000) {
      // Handle duplicate key error
      const field = Object.keys(err.keyValue)[0];
      throw new Error(`${field} already exists`);
    } else {
      // Handle other errors
      console.error('Database error:', err);
      throw new Error('Database operation failed');
    }
  }
}

// Using promises
function findUserById(id) {
  return User.findById(id)
    .then(user => {
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    })
    .catch(err => {
      if (err.name === 'CastError') {
        throw new Error('Invalid ID format');
      }
      throw err;
    });
}

// Global error handling for Mongoose
mongoose.connection.on('error', err => {
  console.error('MongoDB connection error:', err);
  // Implement reconnection logic or notify administrators
});
```

**Question 14: How do you implement versioning in Mongoose?**

**Answer:** Mongoose provides built-in versioning with the `versionKey` option:

```javascript
// Schema with versioning enabled (default)
const documentSchema = new Schema({
  title: String,
  content: String
}, {
  // The default version key is '__v'
  versionKey: '__v'
});

// Schema with custom version key
const customVersionSchema = new Schema({
  title: String,
  content: String
}, {
  versionKey: 'version'
});

// Schema with versioning disabled
const noVersionSchema = new Schema({
  title: String,
  content: String
}, {
  versionKey: false
});

// Using versioning to prevent conflicts
async function updateDocument(id, update) {
  try {
    // Find document with its current version
    const doc = await Document.findById(id);
    if (!doc) throw new Error('Document not found');
    
    const currentVersion = doc.__v;
    
    // Update document and ensure version hasn't changed
    const updatedDoc = await Document.findOneAndUpdate(
      { _id: id, __v: currentVersion },
      { ...update, $inc: { __v: 1 } }, // Increment version
      { new: true }
    );
    
    if (!updatedDoc) {
      throw new Error('Document was modified by another process');
    }
    
    return updatedDoc;
  } catch (err) {
    console.error('Error updating document:', err);
    throw err;
  }
}
```

### Practice Questions for Complex Queries

**Practice Question 1: Write a Mongoose query to find all users who have made a purchase in the last 30 days, along with their total purchase amount and average order value.**

**Answer:**
```javascript
const recentCustomers = await User.aggregate([
  // Lookup orders collection
  {
    $lookup: {
      from: 'orders',
      localField: '_id',
      foreignField: 'user',
      as: 'orders'
    }
  },
  
  // Filter users with orders in the last 30 days
  {
    $match: {
      'orders.orderDate': {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    }
  },
  
  // Add fields for purchase metrics
  {
    $addFields: {
      recentOrders: {
        $filter: {
          input: '$orders',
          as: 'order',
          cond: {
            $gte: [
              '$$order.orderDate',
              new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            ]
          }
        }
      }
    }
  },
  
  // Calculate purchase metrics
  {
    $addFields: {
      totalPurchaseAmount: { $sum: '$recentOrders.totalAmount' },
      orderCount: { $size: '$recentOrders' },
      averageOrderValue: {
        $cond: [
          { $eq: [{ $size: '$recentOrders' }, 0] },
          0,
          { $divide: [{ $sum: '$recentOrders.totalAmount' }, { $size: '$recentOrders' }] }
        ]
      }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      email: 1,
      totalPurchaseAmount: 1,
      orderCount: 1,
      averageOrderValue: 1
    }
  },
  
  // Sort by total purchase amount in descending order
  { $sort: { totalPurchaseAmount: -1 } }
]);
```

**Practice Question 2: Write a Mongoose query to find products that are low in stock (less than 10 units) and have high demand (more than 50 orders in the last week).**

**Answer:**
```javascript
const lowStockHighDemand = await Product.aggregate([
  // Match products with low stock
  {
    $match: {
      stockQuantity: { $lt: 10 }
    }
  },
  
  // Lookup orders collection
  {
    $lookup: {
      from: 'orders',
      let: { productId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                // Match orders containing this product
                { $in: ['$$productId', '$items.product'] },
                // Match orders from the last week
                { $gte: ['$orderDate', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        },
        // Unwind items array to get individual product entries
        { $unwind: '$items' },
        // Match only items for this product
        {
          $match: {
            $expr: { $eq: ['$items.product', '$$productId'] }
          }
        },
        // Project only needed fields
        {
          $project: {
            _id: 1,
            orderDate: 1,
            quantity: '$items.quantity'
          }
        }
      ],
      as: 'recentOrders'
    }
  },
  
  // Calculate order metrics
  {
    $addFields: {
      orderCount: { $size: '$recentOrders' },
      totalOrderedQuantity: { $sum: '$recentOrders.quantity' }
    }
  },
  
  // Filter products with high demand
  {
    $match: {
      orderCount: { $gt: 50 }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      category: 1,
      price: 1,
      stockQuantity: 1,
      orderCount: 1,
      totalOrderedQuantity: 1,
      // Calculate how many days until stock runs out based on current demand
      estimatedDaysUntilStockout: {
        $cond: [
          { $eq: ['$totalOrderedQuantity', 0] },
          null, // Avoid division by zero
          {
            $ceil: {
              $divide: [
                '$stockQuantity',
                { $divide: ['$totalOrderedQuantity', 7] } // Daily demand rate
              ]
            }
          }
        ]
      }
    }
  },
  
  // Sort by estimated days until stockout (ascending)
  { $sort: { estimatedDaysUntilStockout: 1 } }
]);
```

**Practice Question 3: Write a Mongoose query to find the most active users in a social media application, based on posts, comments, and likes in the last month.**

**Answer:**
```javascript
const mostActiveUsers = await User.aggregate([
  // Match only active users
  {
    $match: {
      isActive: true,
      lastLoginDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Lookup posts collection
  {
    $lookup: {
      from: 'posts',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$author', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentPosts'
    }
  },
  
  // Lookup comments collection
  {
    $lookup: {
      from: 'comments',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$author', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentComments'
    }
  },
  
  // Lookup likes collection
  {
    $lookup: {
      from: 'likes',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$user', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentLikes'
    }
  },
  
  // Calculate activity metrics
  {
    $addFields: {
      postCount: { $size: '$recentPosts' },
      commentCount: { $size: '$recentComments' },
      likeCount: { $size: '$recentLikes' },
      // Calculate activity score with weighted values
      activityScore: {
        $add: [
          { $multiply: [{ $size: '$recentPosts' }, 5] },     // Each post is worth 5 points
          { $multiply: [{ $size: '$recentComments' }, 2] },  // Each comment is worth 2 points
          { $size: '$recentLikes' }                          // Each like is worth 1 point
        ]
      },
      // Calculate daily activity rate
      dailyActivityRate: {
        $divide: [
          {
            $add: [
              { $multiply: [{ $size: '$recentPosts' }, 5] },
              { $multiply: [{ $size: '$recentComments' }, 2] },
              { $size: '$recentLikes' }
            ]
          },
          30 // Last 30 days
        ]
      }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      username: 1,
      profilePicture: 1,
      postCount: 1,
      commentCount: 1,
      likeCount: 1,
      activityScore: 1,
      dailyActivityRate: 1
    }
  },
  
  // Sort by activity score in descending order
  { $sort: { activityScore: -1 } },
  
  // Limit to top 100 most active users
  { $limit: 100 }
]);
```

**Practice Question 4: Write a Mongoose query to implement a product recommendation system based on user purchase history and product categories.**

**Answer:**
```javascript
// Get product recommendations for a specific user
async function getProductRecommendations(userId) {
  // Step 1: Find the user's purchase history
  const user = await User.findById(userId).populate({
    path: 'orders',
    populate: {
      path: 'items.product',
      select: 'category tags'
    }
  });
  
  if (!user || !user.orders || user.orders.length === 0) {
    return []; // No purchase history to base recommendations on
  }
  
  // Step 2: Extract categories and tags from purchased products
  const purchasedProductIds = [];
  const categories = new Set();
  const tags = new Set();
  
  user.orders.forEach(order => {
    order.items.forEach(item => {
      if (item.product) {
        purchasedProductIds.push(item.product._id);
        
        if (item.product.category) {
          categories.add(item.product.category);
        }
        
        if (item.product.tags && Array.isArray(item.product.tags)) {
          item.product.tags.forEach(tag => tags.add(tag));
        }
      }
    });
  });
  
  // Step 3: Find similar products using aggregation
  const recommendations = await Product.aggregate([
    // Match products in the same categories or with the same tags
    {
      $match: {
        $and: [
          // Exclude already purchased products
          { _id: { $nin: purchasedProductIds } },
          // Include products with matching categories or tags
          {
            $or: [
              { category: { $in: Array.from(categories) } },
              { tags: { $in: Array.from(tags) } }
            ]
          }
        ]
      }
    },
    
    // Add a relevance score based on category and tag matches
    {
      $addFields: {
        categoryMatch: {
          $cond: [
            { $in: ['$category', Array.from(categories)] },
            1,
            0
          ]
        },
        tagMatches: {
          $size: {
            $filter: {
              input: '$tags',
              as: 'tag',
              cond: { $in: ['$$tag', Array.from(tags)] }
            }
          }
        }
      }
    },
    
    // Calculate overall relevance score
    {
      $addFields: {
        relevanceScore: {
          $add: [
            { $multiply: ['$categoryMatch', 3] }, // Category match is worth 3 points
            '$tagMatches'                         // Each tag match is worth 1 point
          ]
        }
      }
    },
    
    // Filter out products with no relevance
    {
      $match: {
        relevanceScore: { $gt: 0 }
      }
    },
    
    // Lookup product reviews for rating information
    {
      $lookup: {
        from: 'reviews',
        localField: '_id',
        foreignField: 'product',
        as: 'reviews'
      }
    },
    
    // Add average rating field
    {
      $addFields: {
        reviewCount: { $size: '$reviews' },
        averageRating: {
          $cond: [
            { $eq: [{ $size: '$reviews' }, 0] },
            0,
            { $avg: '$reviews.rating' }
          ]
        }
      }
    },
    
    // Calculate final recommendation score
    {
      $addFields: {
        recommendationScore: {
          $add: [
            '$relevanceScore',
            { $multiply: ['$averageRating', 0.5] } // Rating bonus (0-5 points)
          ]
        }
      }
    },
    
    // Project only needed fields
    {
      $project: {
        _id: 1,
        name: 1,
        category: 1,
        price: 1,
        description: 1,
        imageUrl: 1,
        averageRating: 1,
        reviewCount: 1,
        recommendationScore: 1
      }
    },
    
    // Sort by recommendation score in descending order
    { $sort: { recommendationScore: -1 } },
    
    // Limit to top 10 recommendations
    { $limit: 10 }
  ]);
  
  return recommendations;
}
```

## Conclusion

This comprehensive guide covers a wide range of Mongoose topics, from basic concepts to advanced queries and best practices. By working through these questions and examples over the 30-day learning plan, you'll develop a strong understanding of Mongoose and be well-prepared for interviews and real-world MongoDB development with Node.js.

Remember that mastering Mongoose requires both theoretical knowledge and practical experience. Try to implement these examples in your own projects, experiment with different query techniques, and challenge yourself to optimize your database operations.

Good luck with your Mongoose learning journey!
```
```