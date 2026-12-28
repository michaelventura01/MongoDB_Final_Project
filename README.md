# MongoDB Final Project

**Repository:**
[michaelventura01/MongoDB_Final_Project](https://github.com/michaelventura01/MongoDB_Final_Project)\
**Database:** `university_final_nosql`\
**Project type:** Academic NoSQL database design and administration\
**Primary platform:** MongoDB 5.x+, `mongosh`, MongoDB Compass, MongoDB
Atlas

## 1. Executive summary

This repository is an academic final project for a NoSQL database
course. It demonstrates document-oriented data modeling and core MongoDB
administration/querying capabilities through a small
university/social-content domain.

The implementation uses five collections:

-   `users`
-   `profiles`
-   `posts`
-   `tags`
-   `places`

The exercises cover embedded and referenced relationships, JSON Schema
validation, ordinary and pipeline `$lookup` joins, geospatial indexing
and queries, aggregation pipelines, invalid-document handling, local
backup/restore, Compass workflows, and Atlas connection guidance.

The default database name is `university_final_nosql`.

## 2. Objectives and scope

The README defines the project objective as designing and demonstrating
a MongoDB NoSQL model covering:

1.  Embedded versus referenced document relationships.
2.  Schema validation using `$jsonSchema` and `collMod`.
3.  Related-document queries with `$lookup`.
4.  Geospatial data, indexes, and proximity/area queries.
5.  Aggregation pipelines.
6.  MongoDB Compass GUI operations.
7.  Backup and restore.
8.  MongoDB Atlas connectivity and query execution.

This is a database modeling and administration demonstration. The
repository does not describe a production web application or API
service.

## 3. Repository contents

The repository root contains the following documented artifacts:

  -----------------------------------------------------------------------------------
  Path                                            Purpose
  ----------------------------------------------- -----------------------------------
  `README.md`                                     English project brief,
                                                  requirements, execution sequence,
                                                  and grading

  `README_ES.txt`                                 Spanish project brief

  `rubric_es.txt`                                 Evaluation rubric

  `PROYECTO FINAL MONGODB -MICHAEL VENTURA.pdf`   Project PDF artifact

  `scripts/`                                      MongoDB seed, validation, index,
                                                  join, aggregation,
                                                  invalid-document, backup, and Atlas
                                                  examples

  `datasets/`                                     JSON and GeoJSON sample data

  `compass/compass_tasks.txt`                     GUI tasks for MongoDB Compass

  `submission/checklist.txt`                      Submission checklist

  `backup/university_final_nosql/`                BSON dump and metadata files for
                                                  the sample database

  `mongosh`                                       Empty placeholder file in the
                                                  repository root
  -----------------------------------------------------------------------------------

### Script inventory

  --------------------------------------------------------------------------------
  Script                                       Responsibility
  -------------------------------------------- -----------------------------------
  `scripts/01_seed_data.mjs`                   Resets and seeds the sample
                                               collections

  `scripts/01_seed_data.js`                    Alternate seed script in `.js`
                                               format

  `scripts/02_schema_validation.mjs`           Applies collection validators

  `scripts/03_indexes_and_geospatial.mjs`      Creates indexes and demonstrates
                                               `$near` / `$geoWithin`

  `scripts/04_lookup_examples.mjs`             Demonstrates joins between posts,
                                               users, tags, and profiles

  `scripts/05_aggregation_examples.mjs`        Demonstrates tag counts, author
                                               post counts, and title-length
                                               buckets

  `scripts/06_invalid_docs_demo.mjs`           Demonstrates validation rejection
                                               and temporary warning mode

  `scripts/07_backup_restore.sh`               Runs local `mongodump` and
                                               `mongorestore`; Atlas commands are
                                               examples

  `scripts/08_atlas_connection_examples.txt`   Atlas setup and connection guidance
  --------------------------------------------------------------------------------

### Dataset inventory

  -----------------------------------------------------------------------
  File                                Content
  ----------------------------------- -----------------------------------
  `datasets/users.json`               Sample users with embedded profile
                                      and address information

  `datasets/posts.json`               Sample posts with user references
                                      and embedded tags

  `datasets/tags.json`                Reusable tag documents

  `datasets/places.geojson`           Three Santo Domingo point features

  `datasets/newPlaces.geojson`        Two additional Santo Domingo point
                                      features
  -----------------------------------------------------------------------

The seed script inserts sample documents directly in the script rather
than reading these dataset files. The files provide separate
sample/import material.

## 4. Data model

### 4.1 Collections

**`users`**

Stores user identity fields (`username`, `email`) and demonstrates
embedding:

-   A single `profile` subdocument (embedded 1:1 pattern).
-   An `addresses` array (embedded 1:N pattern).

**`profiles`**

Stores profile biography data in a separate collection with a `userId`
reference. This demonstrates a referenced 1:1 relationship alongside the
embedded profile example in `users`.

**`posts`**

Stores post documents with:

-   `userId`: reference to the author in `users`.
-   `title` and `content`.
-   `tags_ref`: array of ObjectId references to `tags`.
-   `tags_embedded`: array of tag strings embedded directly in the post.
-   `createdAt`: timestamp generated by the seed script.

This demonstrates a referenced 1:N relationship between users and posts,
plus two alternative ways to represent tag associations.

**`tags`**

Stores reusable tag documents with `_id` and `name`. Posts refer to
these documents through `tags_ref`.

**`places`**

Stores named GeoJSON Point locations in the `location` field.
Coordinates use GeoJSON order: longitude first, latitude second.

### 4.2 Relationship overview

``` mermaid
erDiagram
    USERS ||--o{ POSTS : authors
    USERS ||--o| PROFILES : references
    POSTS }o--o{ TAGS : tags_ref
    USERS ||--o{ ADDRESSES : embeds
    USERS ||--|| USER_PROFILE : embeds
    PLACES {
        string name
        GeoJSON_Point location
    }
```

The embedded `profile` and referenced `profiles` collection are both
present intentionally as contrasting modeling examples. `tags_embedded`
and `tags_ref` likewise illustrate embedded and referenced tag
representations.

### 4.3 Modeling trade-offs

  -------------------------------------------------------------------------------------
  Pattern           Repository example      Benefit           Trade-off
  ----------------- ----------------------- ----------------- -------------------------
  Embedded 1:1      `users.profile`         Read user and     Duplicates profile data
                                            profile together  if separately maintained

  Embedded 1:N      `users.addresses`       Related addresses Array can grow and is
                                            travel with the   updated with the parent
                                            user              

  Referenced 1:1    `profiles.userId`       Separates profile Requires a join when
                                            data              profile data is needed

  Referenced 1:N    `posts.userId`          Posts are         Author data requires
                                            independently     `$lookup`
                                            addressable       

  Referenced N:N    `posts.tags_ref` →      Reusable tag      Requires join logic
                    `tags._id`              records           

  Embedded tags     `posts.tags_embedded`   Convenient reads  Tag text can become
                                            for small tag     duplicated/inconsistent
                                            arrays            
  -------------------------------------------------------------------------------------

The project is a teaching example; it does not enforce every relational
cardinality with unique constraints or foreign-key semantics.

## 5. Schema validation

`scripts/02_schema_validation.mjs` applies collection validators with
`collMod`.

### Users validator

Requires:

-   `username` as a string with minimum length 3.
-   `email` as a string matching the configured pattern.
-   If `addresses` is present, it must be an array of objects with
    `type`, `city`, and `country`.
-   Address type is restricted to `home`, `work`, or `other`.

### Posts validator

Requires:

-   `title` as a non-empty string.
-   `userId` as an ObjectId.
-   Optional `tags_embedded` array containing strings.
-   Optional `tags_ref` array containing ObjectIds.

### Places validator

Requires:

-   `name` as a string.
-   `location` as an object with GeoJSON `type: "Point"`.
-   Exactly two numeric coordinates.

### Validation behavior

The scripts use:

-   `validationLevel: "moderate"`
-   `validationAction: "error"`

The invalid-document demonstration attempts to insert a post without
`title`, catches the expected validation error, temporarily changes the
`posts` action to `warn`, runs an approximate invalid-document search,
then restores `error`.

**Implementation review note:** The email regex is embedded in a
JavaScript string. Verify its escaping in the checked-in script and test
representative valid/invalid addresses in the target `mongosh` version.
Also test the validator against all imported data, not just the seed
records.

## 6. Indexing and geospatial queries

`scripts/03_indexes_and_geospatial.mjs` creates:

  --------------------------------------------------------------------------------
  Collection              Index                            Purpose
  ----------------------- -------------------------------- -----------------------
  `users`                 `{ email: 1 }`, unique           Enforces unique email
                                                           values

  `posts`                 `{ userId: 1, createdAt: -1 }`   Supports
                                                           author/time-oriented
                                                           post access

  `places`                `{ location: "2dsphere" }`       Enables spherical
                                                           geospatial operations
  --------------------------------------------------------------------------------

The script demonstrates:

### Proximity search with `$near`

Searches within 3,000 meters of the UASD coordinate:

``` javascript
mydb.places.find({
  location: {
    $near: {
      $geometry: {
        type: "Point",
        coordinates: [-69.91997, 18.46077]
      },
      $maxDistance: 3000
    }
  }
}).limit(5)
```

### Area search with `$geoWithin`

Uses `$centerSphere` to find places within an approximate five-kilometer
radius. The script converts kilometers to radians using an Earth-radius
approximation of 6,378.1 km.

### GeoJSON coordinate convention

GeoJSON Point coordinates must be `[longitude, latitude]`. The supplied
sample points include:

-   Universidad Autónoma de Santo Domingo
-   Parque Mirador Sur
-   Faro a Colón
-   PriceSmart (in `newPlaces.geojson`)
-   Plaza Juan Barón (in `newPlaces.geojson`)

The extra GeoJSON file is provided as sample data; the seed script
inserts only the first three places.

## 7. Related-document queries with `$lookup`

`scripts/04_lookup_examples.mjs` contains three join demonstrations.

### Posts to users

Uses `localField: "userId"` and `foreignField: "_id"` to resolve each
post's author, then unwinds the author and projects the title, username,
and embedded tags.

### Posts to tags with a pipeline lookup

Uses `$lookup` with `let` and `$expr` / `$in` to match each post's
`tags_ref` ObjectIds to `tags._id`. It projects tag names into
`tags_joined`.

### Users to profiles

Joins `users._id` to `profiles.userId`. `$unwind` uses
`preserveNullAndEmptyArrays: true`, so users without a referenced
profile remain in the result.

These examples demonstrate basic and pipeline-based `$lookup`, as well
as optional one-to-one relationships.

## 8. Aggregation pipelines

`scripts/05_aggregation_examples.mjs` includes three pipelines.

### 8.1 Posts per embedded tag

Stages:

1.  `$unwind` `tags_embedded`.
2.  `$group` by tag and count records.
3.  `$sort` by descending count.

### 8.2 Top authors by post count

Stages:

1.  `$group` posts by `userId`.
2.  `$sort` by post count.
3.  `$lookup` users.
4.  `$unwind` author.
5.  `$project` username and count.

### 8.3 Title-length buckets

Stages:

1.  `$project` title length with `$strLenCP`.
2.  `$bucket` title lengths using boundaries `[0, 5, 10, 20, 100]`.
3.  Count documents per bucket.

These are illustrative pipelines over the small seeded dataset, not
production-scale analytics benchmarks.

## 9. MongoDB Compass

`compass/compass_tasks.txt` describes the GUI walkthrough:

1.  Install MongoDB Compass.
2.  Connect to a local MongoDB instance or Atlas using a connection
    string.
3.  Explore `users`, `profiles`, `posts`, `tags`, and `places`.
4.  Use the Schema tab to inspect field types.
5.  Build an aggregation using `$unwind` and `$group` to count
    `tags_embedded`.
6.  Confirm the `2dsphere` index on `places`.
7.  Run a `$near` query.
8.  Attempt to insert a post without `title` and observe validation
    rejection.
9.  Optionally import `datasets/places.geojson`.

The repository contains task instructions; screenshots/evidence files
are not listed in the `compass/` directory.

## 10. MongoDB Atlas

`scripts/08_atlas_connection_examples.txt` outlines the following setup:

1.  Create an Atlas account and cluster.
2.  Create a database user.
3.  Configure Network Access.
4.  Retrieve a connection string.
5.  Connect through Compass or `mongosh`.
6.  Use the `university_final_nosql` database.
7.  Run scripts 01--06 against the Atlas cluster.
8.  Verify indexes and geospatial queries.
9.  Optionally enable backups depending on the Atlas plan.

The Atlas commands in the backup script are commented examples. No
credentials or connection URI are included in the repository.

**Security note:** Prefer allowing only the required client IP ranges.
Avoid leaving broad network access enabled after testing. Never commit
database passwords or live connection strings.

## 11. Backup and restore

`scripts/07_backup_restore.sh` uses MongoDB Database Tools:

``` bash
mongodump --db=university_final_nosql --out=./backup
mongorestore --db=university_final_nosql_restored ./backup/university_final_nosql
```

The script sets `set -euo pipefail`, so a failed command stops
execution. It creates a local dump and restores it into a separate
database named `university_final_nosql_restored`.

The repository also contains `backup/university_final_nosql/` with BSON
files and metadata for:

-   `users`
-   `profiles`
-   `posts`
-   `tags`
-   `places`

This confirms that a dump artifact is committed. The script's Atlas
backup/restore lines are commented examples and require a real URI and
environment-specific adjustments.

## 12. Setup and execution

### Requirements

-   MongoDB 5.x or later, local or Atlas.
-   `mongosh`.
-   MongoDB Database Tools (`mongodump`, `mongorestore`) for
    backup/restore.
-   MongoDB Compass for GUI exercises.
-   Permissions to create indexes and execute `collMod`.
-   Node.js is optional according to the README; the core scripts run in
    `mongosh`.

### Run the scripts

From the repository root, connect to the intended MongoDB deployment and
execute:

``` bash
mongosh scripts/01_seed_data.mjs
mongosh scripts/02_schema_validation.mjs
mongosh scripts/03_indexes_and_geospatial.mjs
mongosh scripts/04_lookup_examples.mjs
mongosh scripts/05_aggregation_examples.mjs
mongosh scripts/06_invalid_docs_demo.mjs
```

For backup and restore, inspect the variables and target paths first,
then run:

``` bash
bash scripts/07_backup_restore.sh
```

### Important execution warning

The seed script drops the existing `users`, `profiles`, `posts`, `tags`,
and `places` collections before recreating them. Do not run it against
data you need to preserve. Use a disposable development database or take
a verified backup first.

The `.js` and `.mjs` seed scripts are alternate versions of the same
seed operation. Run only one of them for a fresh reset.

## 13. Evaluation rubric

The repository's Spanish rubric assigns 20 points:

  Criterion                         Points
  ------------------------------- --------
  Data model and relationships           5
  Schema validation                      3
  `$lookup` and related queries          3
  Geospatial features                    3
  Aggregation pipelines                  3
  Backup and restore                     2
  Compass / Atlas evidence               1
  **Total**                         **20**

The rubric notes that clarity, code cleanliness, naming,
reproducibility, and evidence may influence the evaluation by up to ±1
point.

## 14. Submission checklist and evidence status

`submission/checklist.txt` marks the following items as complete:

-   Model documentation.
-   Scripts 01--06.
-   `$lookup` examples.
-   Geospatial index and query examples.
-   Aggregation examples.
-   Validation and invalid-document demonstration.
-   Backup/restore.
-   Compass/Atlas evidence.
-   README execution instructions.

The repository currently contains the checklist and a BSON backup
directory. The `compass/` folder lists a task guide rather than
screenshots. Treat the checklist as the project's declared status, not
independent proof that every command was executed in the current
environment. For a portfolio presentation, retain terminal output and
Compass/Atlas screenshots alongside the scripts.

## 15. Technical observations and improvement opportunities

These are review recommendations based on the checked-in artifacts, not
claims that the repository already implements them:

1.  **Clarify the canonical seed script.** Keep either `.js` or `.mjs`
    as the documented default to avoid ambiguity.
2.  **Make seeding safer.** Add a confirmation guard or a separate reset
    flag because the seed script drops collections.
3.  **Align dataset loading.** The JSON/GeoJSON files are present, while
    the seed script inserts inline records. Document whether the files
    are import alternatives or make the seed script load them directly.
4.  **Validate the email regex.** Confirm JavaScript escaping and add
    positive/negative test cases.
5.  **Strengthen schema rules.** Consider coordinate bounds, required
    address types, and explicit additional-property behavior where
    appropriate.
6.  **Add repeatable assertions.** Validate collection counts, unique
    index creation, join output, and geospatial query results.
7.  **Add Compass evidence.** Include screenshots of schema inspection,
    indexes, aggregation stages, and rejected invalid inserts.
8.  **Add Atlas evidence safely.** Include redacted screenshots or logs;
    never include credentials.
9.  **Test restore separately.** Verify restored collection counts and
    indexes after `mongorestore`.
10. **Document relationship integrity.** MongoDB references do not
    automatically enforce foreign keys; add checks for orphaned `userId`
    and `tags_ref` values if referential integrity is part of the
    learning objective.

## 16. Conclusion

`MongoDB_Final_Project` is a practical academic demonstration of MongoDB
document modeling and database administration. Its strongest coverage is
the combination of embedded/referenced document patterns, schema
validation, `$lookup`, geospatial indexing and queries, aggregation
pipelines, and backup/restore workflows.

The repository includes executable `mongosh` examples, sample
JSON/GeoJSON data, Compass task instructions, an Atlas connection guide,
a submission checklist, and BSON backup artifacts. Its main portfolio
value is demonstrating core NoSQL database design and query techniques
in a small, reproducible dataset.

## 17. References

-   GitHub repository:
    https://github.com/michaelventura01/MongoDB_Final_Project
-   MongoDB Manual: https://www.mongodb.com/docs/manual/
-   MongoDB `mongosh`: https://www.mongodb.com/docs/mongodb-shell/
-   MongoDB Compass: https://www.mongodb.com/products/tools/compass
-   MongoDB Atlas: https://www.mongodb.com/atlas
-   MongoDB Database Tools: https://www.mongodb.com/docs/database-tools/
