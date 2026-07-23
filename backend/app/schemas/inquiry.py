from pydantic import BaseModel, Field


class InquiryCreate(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)


class InquiryRead(BaseModel):
    id: int
    property_id: str
    message: str

    model_config = {"from_attributes": True}
