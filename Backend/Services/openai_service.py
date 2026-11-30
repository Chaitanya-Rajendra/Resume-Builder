import json
import os

from openai import OpenAI


def generate_documents(
    base_cv: str,
    job_description: str,
    instructions: str | None = None,
    current_cv: str | None = None,
    current_cover_letter: str | None = None,
) -> dict[str, str]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "OPENAI_API_KEY is not configured. Add it to the Backend .env file."
        )

    user_content = [
        "Create a tailored CV and cover letter for the role below.",
        "Use only facts present in the base CV. Do not invent employers, dates, "
        "qualifications, metrics, or achievements.",
        "Return a JSON object with exactly these string keys: tailored_cv and "
        "cover_letter.",
        f"BASE CV:\n{base_cv}",
        f"JOB DESCRIPTION:\n{job_description}",
    ]
    if instructions:
        user_content.append(f"APPLICANT INSTRUCTIONS:\n{instructions}")
    if current_cv or current_cover_letter:
        user_content.extend(
            [
                "Revise the following drafts using the applicant instructions. "
                "Preserve accurate facts and improve relevance and clarity.",
                f"CURRENT TAILORED CV:\n{current_cv or ''}",
                f"CURRENT COVER LETTER:\n{current_cover_letter or ''}",
            ]
        )

    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a careful career-writing assistant. Be truthful, "
                    "specific, concise, and professional. Never fabricate "
                    "candidate experience."
                ),
            },
            {"role": "user", "content": "\n\n".join(user_content)},
        ],
        response_format={"type": "json_object"},
        temperature=0.4,
    )

    content = response.choices[0].message.content
    if not content:
        raise ValueError("The document generation service returned an empty response.")

    try:
        documents = json.loads(content)
    except json.JSONDecodeError as exc:
        raise ValueError(
            "The document generation service returned invalid JSON."
        ) from exc

    tailored_cv = documents.get("tailored_cv")
    cover_letter = documents.get("cover_letter")
    if not isinstance(tailored_cv, str) or not tailored_cv.strip():
        raise ValueError("The generated response is missing a valid tailored CV.")
    if not isinstance(cover_letter, str) or not cover_letter.strip():
        raise ValueError("The generated response is missing a valid cover letter.")

    return {
        "tailored_cv": tailored_cv.strip(),
        "cover_letter": cover_letter.strip(),
    }