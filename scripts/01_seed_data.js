const mydb = db.getSiblingDB("university_final_nosql");

// Limpieza mínima
mydb.users?.drop();
mydb.profiles?.drop();
mydb.posts?.drop();
mydb.tags?.drop();
mydb.places?.drop();

mydb.createCollection("users");
mydb.users.insertMany([
  {
    _id: new ObjectId("66f100000000000000000001"),
    username: "bismark",
    email: "bismark@example.com",
    profile: { fullName: "Bismark Montero", role: "Student", phone: "+1-809-555-0101" },
    addresses: [
      { type: "home", street: "Av. Máximo Gómez", city: "Santo Domingo", country: "DO" },
      { type: "work", street: "Calle Proyecto", city: "Santo Domingo", country: "DO" }
    ]
  },
  {
    _id: new ObjectId("66f100000000000000000002"),
    username: "diana",
    email: "diana@example.com",
    profile: { fullName: "Diana Santa", role: "TA", phone: "+1-809-555-0102" },
    addresses: [
      { type: "home", street: "Av. John F. Kennedy", city: "Santo Domingo", country: "DO" }
    ]
  },
  {
    _id: new ObjectId("66f100000000000000000003"),
    username: "nicolas",
    email: "nicolas@example.com",
    profile: { fullName: "Nicolas Bringas", role: "Student", phone: "+1-809-555-0103" }
  }
]);

mydb.createCollection("profiles");
mydb.profiles.insertMany([
  { userId: new ObjectId("66f100000000000000000001"), bio: "Bio embebida en users, duplicada aquí como ejemplo referenciado" },
  { userId: new ObjectId("66f100000000000000000002"), bio: "Otra bio" }
]);

mydb.createCollection("tags");
mydb.tags.insertMany([
  { _id: new ObjectId("66f300000000000000000001"), name: "nosql" },
  { _id: new ObjectId("66f300000000000000000002"), name: "mongodb" },
  { _id: new ObjectId("66f300000000000000000003"), name: "geo" },
  { _id: new ObjectId("66f300000000000000000004"), name: "demo" }
]);

mydb.createCollection("posts");
mydb.posts.insertMany([
  {
    _id: new ObjectId("66f200000000000000000001"),
    userId: new ObjectId("66f100000000000000000001"),
    title: "Primer post",
    content: "Hola MongoDB",
    tags_ref: [ new ObjectId("66f300000000000000000001"), new ObjectId("66f300000000000000000002") ],
    tags_embedded: ["nosql","mongodb"],
    createdAt: new Date()
  },
  {
    _id: new ObjectId("66f200000000000000000002"),
    userId: new ObjectId("66f100000000000000000002"),
    title: "Geospatial demo",
    content: "Probando puntos y consultas",
    tags_ref: [ new ObjectId("66f300000000000000000003"), new ObjectId("66f300000000000000000004") ],
    tags_embedded: ["geo","demo"],
    createdAt: new Date()
  }
]);

mydb.createCollection("places");
mydb.places.insertMany([
  { name: "Universidad Autonoma de Santo Domingo", location: { type: "Point", coordinates: [ -69.91997, 18.46077 ] } },
  { name: "Parque Mirador Sur", location: { type: "Point", coordinates: [ -69.9497, 18.4318 ] } },
  { name: "Faro a Colón", location: { type: "Point", coordinates: [ -69.8735, 18.4801 ] } }
]);

print("Seed completado en DB university_final_nosql");
