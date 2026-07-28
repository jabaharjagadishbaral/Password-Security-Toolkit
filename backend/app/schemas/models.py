from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    password: str = Field(..., max_length=512)


class GenerateRequest(BaseModel):
    mode: str = Field("random", pattern="^(random|pronounceable|passphrase)$")
    length: int = 16
    use_upper: bool = True
    use_lower: bool = True
    use_numbers: bool = True
    use_symbols: bool = True
    avoid_ambiguous: bool = False
    custom_symbols: str | None = None
    word_count: int = 5
    separator: str = "-"
    capitalize: bool = True
    include_number: bool = True


class PolicyValidateRequest(BaseModel):
    password: str = Field(..., max_length=512)
    policy: dict = Field(default_factory=dict)
    username: str | None = None
    email: str | None = None


class BulkAuditRequest(BaseModel):
    passwords: list[str] = Field(..., max_length=20000)


class HibpPrefixRequest(BaseModel):
    prefix: str = Field(..., min_length=5, max_length=5)
