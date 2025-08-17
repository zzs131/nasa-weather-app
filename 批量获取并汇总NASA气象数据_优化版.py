import pandas as pd
import requests
import time
import os
from tqdm import tqdm

PARAMETERS = [
    "ALLSKY_KT", "ALLSKY_SFC_LW_DWN", "ALLSKY_SFC_SW_DWN", "CLRSKY_SFC_SW_DWN",
    "GWETROOT", "GWETTOP", "PRECTOTCORR", "PS", "QV2M", "RH2M",
    "T2M", "T2M_MAX", "T2M_MIN", "T2M_RANGE", "TS",
    "WD10M", "WD50M", "WS10M", "WS10M_MAX", "WS10M_MIN", "WS10M_RANGE",
    "WS50M", "WS50M_MAX", "WS50M_MIN"
]

PARAM_COLS = {
    "ALLSKY_KT": "ALLSKY_KT",
    "ALLSKY_SFC_LW_DWN": "ALLSKY_SFC_LW_DWN",
    "ALLSKY_SFC_SW_DWN": "ALLSKY_SFC_SW_DWN",
    "CLRSKY_SFC_SW_DWN": "CLRSKY_SFC_SW_DWN",
    "GWETROOT": "GWETROOT(m3/m3)",
    "GWETTOP": "GWETTOP(m3/m3)",
    "PRECTOTCORR": "PRECTOTCORR(mm)",
    "PS": "PS(hPa)",
    "QV2M": "QV2M",
    "RH2M": "RH2M",
    "T2M": "T2M(℃)",
    "T2M_MAX": "T2M_MAX",
    "T2M_MIN": "T2M_MIN",
    "T2M_RANGE": "T2M_RANGE",
    "TS": "TS(℃)",
    "WD10M": "WD10M",
    "WD50M": "WD50M",
    "WS10M": "WS10M(m/s)",
    "WS10M_MAX": "WS10M_MAX",
    "WS10M_MIN": "WS10M_MIN",
    "WS10M_RANGE": "WS10M_RANGE",
    "WS50M": "WS50M(m/s)",
    "WS50M_MAX": "WS50M_MAX",
    "WS50M_MIN": "WS50M_MIN"
}

INPUT_CSV = r"c:/Users/Administrator/Desktop/经纬度坐标.csv"
OUTPUT_DIR = r"c:/Users/Administrator/Desktop/气象数据"
os.makedirs(OUTPUT_DIR, exist_ok=True)
OUTPUT_CSV = os.path.join(OUTPUT_DIR, "经纬度坐标_结果.csv")

# 读取原始经纬度表
try:
    df = pd.read_csv(INPUT_CSV, encoding="utf-8")
    if "longitude" not in df.columns or "latitude" not in df.columns:
        print("经纬度列名不正确，请检查CSV文件！")
        exit()
except Exception as e:
    print(f"读取文件时出错: {e}")
    exit()

# 为结果表添加目标参数列
for col in PARAM_COLS.values():
    if col not in df.columns:
        df[col] = None

base_url = "https://power.larc.nasa.gov/api/temporal/monthly/point"

# 添加总进度条
for index, row in tqdm(df.iterrows(), total=len(df), desc="处理进度"):
    lat = row["latitude"]
    lon = row["longitude"]
    year = int(row["YEAR"]) if "YEAR" in row else 2019
    month = int(row["MONTH"]) if "MONTH" in row else 5
    month_abbr = row["MONTH_ABBR"] if "MONTH_ABBR" in row else "MAY"
    params = {
        "latitude": lat,
        "longitude": lon,
        "start": year,
        "end": year,
        "community": "ag",
        "parameters": ",".join(PARAMETERS),
        "format": "CSV",
        "header": "true"
    }
    try:
        max_retries = 5
        for attempt in range(max_retries):
            try:
                response = requests.get(base_url, params=params, timeout=30)
                if response.status_code == 200:
                    raw_filename = os.path.join(OUTPUT_DIR, f"nasa_raw_{lat}_{lon}_{year}_{month_abbr}.csv")
                    with open(raw_filename, "w", encoding="utf-8") as f:
                        f.write(response.text)
                    api_data = pd.read_csv(raw_filename, skiprows=64)
                    # 添加参数处理进度条
                    for param, out_col in tqdm(PARAM_COLS.items(), desc=f"处理经纬度{lat},{lon}的参数", leave=False):
                        try:
                            value = api_data[(api_data["PARAMETER"] == param) & (api_data["YEAR"] == year)][month_abbr].iloc[0]
                            df.at[index, out_col] = value
                        except Exception:
                            print(f"警告：经纬度{lat},{lon}（{year}年{month_abbr}）无{param}数据")
                    print(f"成功填充：经纬度{lat},{lon}（{year}年{month_abbr}）")
                    break  # 成功则跳出重试循环
                else:
                    print(f"请求失败（经纬度：{lat},{lon}），状态码：{response.status_code}，错误详情：{response.text}")
                    time.sleep(2.5)
            except requests.exceptions.RequestException as e:
                print(f"网络请求异常（第{attempt+1}次）：{e}")
                time.sleep(2 + attempt * 2)  # 递增等待时间
        else:
            print(f"经纬度{lat},{lon}（{year}年{month_abbr}）连续多次请求失败，跳过。")
    except Exception as e:
        print(f"处理经纬度{lat},{lon}时出错：{e}")
        continue

# 保存合并后的结果
df.to_csv(OUTPUT_CSV, index=False, encoding="utf-8")
print(f"所有数据已合并到：{OUTPUT_CSV}")