package io.ssafy.munoo.program.util;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TimeUtils {

    public static Integer convertToMinutes(String timeString) {
        if (timeString == null || timeString.isEmpty()) {
            return null;
        }

        try {
            // 숫자만 추출하는 패턴
            Pattern hoursPattern = Pattern.compile("(\\d+)\\s*시간");
            Pattern minutesPattern = Pattern.compile("(\\d+)\\s*분");

            int totalMinutes = 0;

            // 시간 추출
            Matcher hoursMatcher = hoursPattern.matcher(timeString);
            if (hoursMatcher.find()) {
                totalMinutes += Integer.parseInt(hoursMatcher.group(1)) * 60;
            }

            // 분 추출
            Matcher minutesMatcher = minutesPattern.matcher(timeString);
            if (minutesMatcher.find()) {
                totalMinutes += Integer.parseInt(minutesMatcher.group(1));
            }

            if (totalMinutes <= 0) return null;

            return totalMinutes;

        } catch (NumberFormatException e) {
            return null;
        }
    }
}