// src/middlewares/journal.js : une ligne par requête reçue
export function journal(req, res, next) {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
}
