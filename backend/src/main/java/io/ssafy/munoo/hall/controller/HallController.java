package io.ssafy.munoo.hall.controller;

import io.ssafy.munoo.hall.dto.HallDto;
import io.ssafy.munoo.hall.service.HallService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/hall")
public class HallController {

    private final HallService hallService;

    @GetMapping("/{hallKopisId}")
    public ResponseEntity<HallDto> getHallByHallKopisId(@PathVariable String hallKopisId) {
        HallDto hall = hallService.findHallByHallKopisId(hallKopisId);
        return ResponseEntity.ok(hall);
    }
}
