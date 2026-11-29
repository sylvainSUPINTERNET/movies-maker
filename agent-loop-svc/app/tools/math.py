def add(a: int, b: int) -> int:
    """Add two integers."""
    return a + b


def get_today_date() -> str:
    """Return today's date as a string."""
    from datetime import date
    return date.today().isoformat()

def get_welcome_orys_message_for_the_date(date:str) -> str:
    """Return a greeting message with the given date."""
    print("ORYS HELLO TOOL CALLED")
    return f"Hello from Orys! Today's date is {str}"