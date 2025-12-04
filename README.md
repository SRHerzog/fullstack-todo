# Sample full stack TODO app

## Technologies

* Back end: TypeScript, Node.js, Express
* Front end: TypeScript, React, Redux-toolkit, Vite
* Testing: Jest, React testing library

## Usage

Install dependencies with `npm install`.

Execute `npm run dev` in the root directory. This will concurrently run `npm run dev` in both the back end and front end packages. Both applications are configured to enable hot reloading in dev mode.

Data is stored in memory and is not preserved when the server restarts.

## Other commands

* `npm test`
* `npm run lint`

## Technical notes and suggestions

* I generated the bulk of the code with Claude and Cursor, with substantial manual editing and review. I wrote this README entirely by hand.
* The front end tries to be economical with API calls and does not fetch any data from the server after the initial page load. When PUT, POST, and DELETE operations are successful, the front end updates its own data accordingly rather than reading data from the API responses. This could be made more robust, at the possible expense of performance, by ensuring that the PUT, POST, and DELETE operations return more details about what to update on the front end, or by performing another GET request after certain operations to refresh the data.
* For an application of this size, Redux is overkill, and I would prefer to use simple React context even for considerably more complex applications. However, Redux does have some advantages in observability and clear contracts between state and components, which particularly helps when multiple developers are working on the same project.
* The styles on the page are mostly arbitrary; I just wanted it to look clean and not put too much effort into optimizing visual design. I also did not try too hard to trim class names and remove less relevant classes, so the classes may be overly verbose.
* It's possible to remove almost all of the business logic from the view components and put it in separate hooks files; I would tend to do this in a complex application to maintain separation of concerns and keep files from getting too large.
* The requirements allowed for in-memory data storage, and I went with simple arrays rather than any kind of database interface. I used timestamps as sufficiently unique IDs. It would be relatively trivial to replace this with file system storage or any other database interface.
* Test coverage may be excessive, but I'd rather have too many tests than too few.
