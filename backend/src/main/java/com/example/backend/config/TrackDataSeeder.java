package com.example.backend.config;

import com.example.backend.model.Track;
import com.example.backend.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Order(100)
@RequiredArgsConstructor
@Slf4j
public class TrackDataSeeder implements ApplicationRunner {

    private final TrackRepository trackRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (trackRepository.countByIsCatalogTrue() > 0) {
            return;
        }
        List<Track> tracks = new ArrayList<>();
        add(tracks, "IRACING", iracing());
        add(tracks, "ACC", acc());
        add(tracks, "AC", assettoCorsa());
        add(tracks, "LMU", lmu());
        add(tracks, "GT7", gt7());
        add(tracks, "F1_25", f1());
        trackRepository.saveAll(tracks);
        log.info("Seeded {} catalog tracks", tracks.size());
    }

    private void add(List<Track> out, String platform, List<String[]> rows) {
        for (String[] row : rows) {
            out.add(Track.builder()
                    .name(row[0])
                    .location(row.length > 1 ? row[1] : null)
                    .platform(platform)
                    .isCatalog(true)
                    .build());
        }
    }

    private List<String[]> iracing() {
        return List.of(
                arr("Circuit de Spa-Francorchamps", "Belgium"),
                arr("Nürburgring Nordschleife", "Germany"),
                arr("Nürburgring Grand-Prix-Strecke", "Germany"),
                arr("Silverstone Circuit", "United Kingdom"),
                arr("Circuit of the Americas", "USA"),
                arr("Road America", "USA"),
                arr("Sebring International Raceway", "USA"),
                arr("Daytona International Speedway", "USA"),
                arr("Watkins Glen International", "USA"),
                arr("Lime Rock Park", "USA"),
                arr("Mid-Ohio Sports Car Course", "USA"),
                arr("Virginia International Raceway", "USA"),
                arr("Charlotte Motor Speedway Road Course", "USA"),
                arr("Barber Motorsports Park", "USA"),
                arr("Road Atlanta", "USA"),
                arr("Laguna Seca", "USA"),
                arr("Sonoma Raceway", "USA"),
                arr("Long Beach Street Circuit", "USA"),
                arr("Indianapolis Motor Speedway Road Course", "USA"),
                arr("Mount Panorama Circuit", "Australia"),
                arr("Phillip Island", "Australia"),
                arr("Suzuka International Racing Course", "Japan"),
                arr("Okayama International Circuit", "Japan"),
                arr("Tsukuba Circuit", "Japan"),
                arr("Autodromo Nazionale Monza", "Italy"),
                arr("Imola", "Italy"),
                arr("Mugello Circuit", "Italy"),
                arr("Red Bull Ring", "Austria"),
                arr("Hungaroring", "Hungary"),
                arr("Zandvoort", "Netherlands"),
                arr("Circuit de Barcelona-Catalunya", "Spain"),
                arr("MotorLand Aragón", "Spain"),
                arr("Brands Hatch", "United Kingdom"),
                arr("Donington Park", "United Kingdom"),
                arr("Oulton Park", "United Kingdom"),
                arr("Snetterton", "United Kingdom"),
                arr("Thruxton", "United Kingdom"),
                arr("Cadwell Park", "United Kingdom"),
                arr("Le Mans Circuit de la Sarthe", "France"),
                arr("Hockenheimring", "Germany"),
                arr("Interlagos", "Brazil"),
                arr("Canadian Tire Motorsport Park", "Canada"),
                arr("Autódromo José Carlos Pace", "Brazil"),
                arr("Twin Ring Motegi", "Japan"),
                arr("Oran Park Raceway", "Australia"),
                arr("Charlotte Roval", "USA"),
                arr("Talladega Superspeedway", "USA"),
                arr("Atlanta Motor Speedway", "USA"),
                arr("Homestead-Miami Speedway", "USA"),
                arr("Phoenix Raceway", "USA")
        );
    }

    private List<String[]> acc() {
        return List.of(
                arr("Monza", "Italy"),
                arr("Spa-Francorchamps", "Belgium"),
                arr("Nürburgring", "Germany"),
                arr("Silverstone", "United Kingdom"),
                arr("Brands Hatch", "United Kingdom"),
                arr("Donington Park", "United Kingdom"),
                arr("Oulton Park", "United Kingdom"),
                arr("Snetterton", "United Kingdom"),
                arr("Misano", "Italy"),
                arr("Imola", "Italy"),
                arr("Hungaroring", "Hungary"),
                arr("Zandvoort", "Netherlands"),
                arr("Barcelona", "Spain"),
                arr("Paul Ricard", "France"),
                arr("Mount Panorama Bathurst", "Australia"),
                arr("Laguna Seca", "USA"),
                arr("Suzuka", "Japan"),
                arr("Kyalami", "South Africa"),
                arr("Zolder", "Belgium"),
                arr("Watkins Glen", "USA"),
                arr("COTA", "USA"),
                arr("Indianapolis", "USA"),
                arr("Red Bull Ring", "Austria"),
                arr("Valencia", "Spain")
        );
    }

    private List<String[]> assettoCorsa() {
        return List.of(
                arr("Monza", "Italy"),
                arr("Imola", "Italy"),
                arr("Mugello", "Italy"),
                arr("Vallelunga", "Italy"),
                arr("Spa-Francorchamps", "Belgium"),
                arr("Nürburgring Nordschleife", "Germany"),
                arr("Silverstone", "United Kingdom"),
                arr("Brands Hatch", "United Kingdom"),
                arr("Laguna Seca", "USA"),
                arr("Blackwood", null),
                arr("Drift", null),
                arr("Magione", "Italy")
        );
    }

    private List<String[]> lmu() {
        return List.of(
                arr("Circuit de la Sarthe", "France"),
                arr("Spa-Francorchamps", "Belgium"),
                arr("Sebring", "USA"),
                arr("Qatar", "Qatar"),
                arr("Imola", "Italy"),
                arr("Fuji", "Japan"),
                arr("Interlagos", "Brazil"),
                arr("COTA", "USA"),
                arr("Bahrain", "Bahrain"),
                arr("Monza", "Italy")
        );
    }

    private List<String[]> gt7() {
        return List.of(
                arr("Spa-Francorchamps", "Belgium"),
                arr("Nürburgring Nordschleife", "Germany"),
                arr("Autopolis", "Japan"),
                arr("Suzuka", "Japan"),
                arr("Fuji International Speedway", "Japan"),
                arr("Tokyo Expressway", "Japan"),
                arr("Dragon Trail", "UAE"),
                arr("Sardegna", "Italy"),
                arr("Brands Hatch", "United Kingdom"),
                arr("Red Bull Ring", "Austria"),
                arr("Circuit de Sainte-Croix", null),
                arr("Laguna Seca", "USA"),
                arr("Willow Springs", "USA"),
                arr("Deep Forest Raceway", null),
                arr("Trial Mountain", null),
                arr("Alsace", "France"),
                arr("Monza", "Italy"),
                arr("Interlagos", "Brazil")
        );
    }

    private List<String[]> f1() {
        return List.of(
                arr("Bahrain International Circuit", "Bahrain"),
                arr("Jeddah Corniche Circuit", "Saudi Arabia"),
                arr("Albert Park Circuit", "Australia"),
                arr("Suzuka International Racing Course", "Japan"),
                arr("Shanghai International Circuit", "China"),
                arr("Miami International Autodrome", "USA"),
                arr("Imola", "Italy"),
                arr("Monaco", "Monaco"),
                arr("Circuit Gilles Villeneuve", "Canada"),
                arr("Circuit de Barcelona-Catalunya", "Spain"),
                arr("Red Bull Ring", "Austria"),
                arr("Silverstone Circuit", "United Kingdom"),
                arr("Hungaroring", "Hungary"),
                arr("Spa-Francorchamps", "Belgium"),
                arr("Circuit Zandvoort", "Netherlands"),
                arr("Monza", "Italy"),
                arr("Baku City Circuit", "Azerbaijan"),
                arr("Marina Bay Street Circuit", "Singapore"),
                arr("Circuit of the Americas", "USA"),
                arr("Autódromo Hermanos Rodríguez", "Mexico"),
                arr("Interlagos", "Brazil"),
                arr("Las Vegas Strip Circuit", "USA"),
                arr("Lusail International Circuit", "Qatar"),
                arr("Yas Marina Circuit", "UAE")
        );
    }

    private static String[] arr(String name, String location) {
        return location == null ? new String[]{name} : new String[]{name, location};
    }
}
