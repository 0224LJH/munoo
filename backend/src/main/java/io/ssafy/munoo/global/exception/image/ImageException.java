package io.ssafy.munoo.global.exception.image;

import io.ssafy.munoo.global.exception.BaseException;

public class ImageException extends BaseException {

    public ImageException(String message) {
        super(message);
    }

    public static ImageException failToProcessImage() {
        return new ImageException("이미지 처리 중 오류가 발생했습니다. 다시 시도해주세요");
    }

    public static ImageException emptyFile() {
        return new ImageException("빈 파일입니다.");
    }

    public static ImageException invalidImageFile() {
        return new ImageException("이미지 파일이 아니거나 손상되었습니다.");
    }

    public static ImageException failToDownloadImage(String imageUrl, String msg) {
        return new ImageException("이미지 다운로드 실패 - imageUrl : " + imageUrl + " error message :" + msg);
    }

    public static ImageException failToReadImage(String imageUrl) {
        return new ImageException("이미지를 읽을 수 없습니다. imageUrl : " + imageUrl);
    }

    public static ImageException failToSaveImage() {
        return new ImageException("이미지를 저장할 수 없습니다.");
    }

    public static ImageException notAllowedType() {
        return new ImageException("허용되지 않는 이미지 타입입니다.");
    }
}
