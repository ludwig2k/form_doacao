import re


def only_digits(value: str) -> str:
    return re.sub(r"\D", "", value)


def is_valid_cpf(cpf: str) -> bool:
    digits = only_digits(cpf)
    if len(digits) != 11 or digits == digits[0] * 11:
        return False

    for check_index in (9, 10):
        total = sum(
            int(digits[num]) * ((check_index + 1) - num) for num in range(check_index)
        )
        expected_digit = ((total * 10) % 11) % 10
        if expected_digit != int(digits[check_index]):
            return False

    return True


def format_cpf(cpf: str) -> str:
    digits = only_digits(cpf)
    return f"{digits[0:3]}.{digits[3:6]}.{digits[6:9]}-{digits[9:11]}"
