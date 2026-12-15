export class ApiResponse<T = null> {
  public readonly success = true;
  public readonly timestamp = new Date().toISOString();

  constructor(
    public readonly statusCode: number,
    public readonly message: string,
    public readonly data: T,
  ) {}
}
