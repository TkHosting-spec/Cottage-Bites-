"""Reproduce the illustrative figures used in 'A Bigger Income Doesn't Guarantee a Richer Life'."""
def fv(pmt_month, rate, years, fee=0.0):
    r = (1 + rate - fee) ** (1 / 12) - 1; b = 0.0
    for _ in range(years * 12): b = b * (1 + r) + pmt_month
    return b
print('A', round(fv(4500 / 12, .05, 20)), 'B', round(fv(1200 / 12, .05, 20)))
print('300/m 30y', round(fv(300, .05, 30)), '20y', round(fv(300, .05, 20)), 'fee1%', round(fv(300, .05, 30, .01)))
print('inflation', round(1000 / 1.02 ** 20))
