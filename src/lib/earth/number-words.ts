const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
]
const TEENS = [
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
]
const TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
]

export function integerToWords(value: number): string {
  const whole = Math.trunc(Math.abs(value))
  if (whole < 10) return ONES[whole]!
  if (whole < 20) return TEENS[whole - 10]!
  if (whole < 100) {
    const ten = TENS[Math.floor(whole / 10)]!
    const one = whole % 10
    return one === 0 ? ten : `${ten}-${ONES[one]!}`
  }
  if (whole < 1000) {
    const hundred = Math.floor(whole / 100)
    const rest = whole % 100
    return rest === 0
      ? `${ONES[hundred]!} hundred`
      : `${ONES[hundred]!} hundred ${integerToWords(rest)}`
  }
  if (whole < 1_000_000) {
    const thousands = Math.floor(whole / 1000)
    const rest = whole % 1000
    return rest === 0
      ? `${integerToWords(thousands)} thousand`
      : `${integerToWords(thousands)} thousand ${integerToWords(rest)}`
  }
  if (whole < 1_000_000_000) {
    const millions = Math.floor(whole / 1_000_000)
    const rest = whole % 1_000_000
    return rest === 0
      ? `${integerToWords(millions)} million`
      : `${integerToWords(millions)} million ${integerToWords(rest)}`
  }
  const billions = Math.floor(whole / 1_000_000_000)
  const rest = whole % 1_000_000_000
  return rest === 0
    ? `${integerToWords(billions)} billion`
    : `${integerToWords(billions)} billion ${integerToWords(rest)}`
}

export function numberToWords(value: number, forceTenth = false): string {
  const sign = value < 0 ? "minus " : ""
  const abs = Math.abs(value)
  const whole = Math.trunc(abs)
  const tenth = Math.round((abs - whole) * 10)
  if (!forceTenth && tenth === 0 && Number.isInteger(value)) {
    return `${sign}${integerToWords(whole)}`
  }
  return `${sign}${integerToWords(whole)} point ${ONES[tenth]!}`
}

export function decimalToWords(value: number, fractionDigits: number): string {
  const sign = value < 0 ? "minus " : ""
  const abs = Math.abs(value)
  const fixed = abs.toFixed(fractionDigits)
  const [wholeText, fractionText = ""] = fixed.split(".")
  const wholeWords = integerToWords(Number(wholeText))
  if (fractionDigits === 0 || /^0+$/.test(fractionText)) {
    return `${sign}${wholeWords}`
  }
  const fractionWords = fractionText
    .split("")
    .map((digit) => ONES[Number(digit)]!)
    .join(" ")
  return `${sign}${wholeWords} point ${fractionWords}`
}
