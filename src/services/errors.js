export class ApiError extends Error {
    constructor(message,status,url){
        super(message);
        this.status = status;
        this.url = url;
    }
}
export class TimeoutError extends Error {}
export class NetworkError extends Error {}