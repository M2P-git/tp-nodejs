// src/utils/erreur-http.js : une erreur qui connaît son code HTTP
export class ErreurHttp extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
