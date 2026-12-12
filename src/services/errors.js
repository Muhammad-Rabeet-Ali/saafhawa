export class ApiError extends Error {
    constructor(msg,status,url){
        super(msg);
        this.status = status;
        this.url = url;
    }
}
export class TimeoutError extends Error {}
export class NetworkError extends Error {}