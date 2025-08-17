package io.ssafy.munoo.image.config;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ImageCategory {
    PROFILE("profile","images/profiles/",400,true),
    PROFILE_ITEM("profile_item","images/profile_items/",400,true),
    STICKER("sticker","images/stickers/",400,true),
    STAMP("stamp","images/stamps/",400,true),
    TICKET("ticket","images/tickets/",800,true),
    PROGRAM_ANIMATED("animated_program","images/programs/animated",480,false),
    PROGRAM_THUMBNAIL("thumb_program","images/programs/thumbnail", 400,false ),
    MOMENT_THUMBNAIL("thumb_moment","images/moments/thumbnail", 400,false ),
    MOMENT("original_moment","images/moments/original",1000,false); // 원본이라고 적긴했어도, 너무 크면 리사이징 적용

    private final String prefix;
    private final String imagePath;
    private final int width; // 폭만 고정
    private final boolean hasTransparency;

    public static String getImagePath(String fileName){

        for (ImageCategory imageCategory : ImageCategory.values()){
            if(fileName.startsWith(imageCategory.getPrefix())){
                return imageCategory.getImagePath();
            }
        }

        return null;
    }


}
