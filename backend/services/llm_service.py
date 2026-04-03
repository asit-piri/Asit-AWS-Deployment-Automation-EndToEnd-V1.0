import os
from openai import AsyncOpenAI
from typing import List, Dict

# Assuming OPENAI_API_KEY is in environment or AWS Secrets Manager
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "mock_key")

client = AsyncOpenAI(api_key=OPENAI_API_KEY)

async def generate_response(messages: List[Dict[str, str]]) -> str:
    """
    Calls the LLM (OpenAI) to generate a response based on the conversation history.
    """
    if OPENAI_API_KEY == "mock_key":
        # Mock response for local development without key
        return "This is a mock response from the AI assistant. Please configure your OPENAI_API_KEY."

    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo", # Or gpt-4
            messages=messages,
            temperature=0.7,
            max_tokens=500
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error calling OpenAI API: {e}")
        return "I'm sorry, I am having trouble connecting to my brain right now."
