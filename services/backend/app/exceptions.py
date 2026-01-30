"""Custom exceptions for the Veo-tool API."""


class APIError(Exception):
    """Base exception for API-related errors.

    Attributes:
        message: Human-readable error message
        status_code: HTTP status code to return
        detail: Additional error details (optional)
    """

    def __init__(
        self,
        message: str,
        status_code: int = 500,
        detail: str | None = None,
    ) -> None:
        self.message = message
        self.status_code = status_code
        self.detail = detail
        super().__init__(self.message)


class MissingApiKeyError(APIError):
    """Raised when a required API key is missing."""

    def __init__(self, service: str) -> None:
        super().__init__(
            message=f"API key for {service} is not configured",
            status_code=500,
            detail=f"Please set {service}_API_KEY environment variable",
        )


class ExternalAPIError(APIError):
    """Raised when an external API call fails."""

    def __init__(
        self,
        service: str,
        message: str,
        detail: str | None = None,
    ) -> None:
        super().__init__(
            message=f"{service} API error: {message}",
            status_code=502,
            detail=detail,
        )


class ValidationError(APIError):
    """Raised when input validation fails."""

    def __init__(self, message: str, detail: str | None = None) -> None:
        super().__init__(
            message=f"Validation error: {message}",
            status_code=422,
            detail=detail,
        )


class TaskNotFoundError(APIError):
    """Raised when a video generation task is not found."""

    def __init__(self, task_id: str) -> None:
        super().__init__(
            message=f"Task {task_id} not found",
            status_code=404,
            detail=f"The video task with ID {task_id} does not exist",
        )
