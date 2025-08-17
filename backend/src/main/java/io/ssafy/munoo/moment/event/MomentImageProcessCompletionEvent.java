package io.ssafy.munoo.moment.event;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MomentImageProcessCompletionEvent {
    List<String> processedFileNames;
    Long momentId;
}
