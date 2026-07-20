package com.fitsync.equipment.config;

import com.fitsync.equipment.entity.Equipment;
import com.fitsync.equipment.repository.EquipmentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class EquipmentDataInitializer implements CommandLineRunner {

    private final EquipmentRepository repository;

    public EquipmentDataInitializer(EquipmentRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {

        if (repository.count() > 0)
            return;

        // Cardio
        add("Treadmill 1");
        add("Treadmill 2");
        add("Treadmill 3");

        add("Elliptical 1");
        add("Elliptical 2");

        add("Spin Bike 1");
        add("Spin Bike 2");
        add("Spin Bike 3");

        add("Rowing Machine");
        add("Air Bike");
        add("Stair Climber");

        // Chest
        add("Flat Bench Press");
        add("Incline Bench Press");
        add("Decline Bench Press");
        add("Pec Deck");
        add("Cable Crossover");

        // Back
        add("Lat Pulldown");
        add("Seated Cable Row");
        add("T-Bar Row");
        add("Assisted Pull Up");

        // Legs
        add("Leg Press");
        add("Hack Squat");
        add("Leg Extension");
        add("Leg Curl");
        add("Calf Raise");

        // Shoulders
        add("Shoulder Press");
        add("Lateral Raise");
        add("Rear Delt Fly");

        // Arms
        add("Preacher Curl");
        add("Tricep Pushdown");

        // Functional
        add("Smith Machine");
        add("Functional Trainer");
        add("Power Rack");

        // Benches
        add("Adjustable Bench 1");
        add("Adjustable Bench 2");
        add("Adjustable Bench 3");
        add("Adjustable Bench 4");

        // Barbells
        add("Olympic Barbell 1");
        add("Olympic Barbell 2");
        add("Olympic Barbell 3");
        add("Olympic Barbell 4");

        // EZ Bars
        add("EZ Curl Bar 1");
        add("EZ Curl Bar 2");

        // Dumbbells (2 each)

        addPair(2.5);
        addPair(5);
        addPair(7.5);
        addPair(10);
        addPair(12.5);
        addPair(15);
        addPair(17.5);
        addPair(20);
        addPair(22.5);
        addPair(25);
        addPair(27.5);
        addPair(30);
        addPair(32.5);
        addPair(35);
        addPair(37.5);
        addPair(40);

        System.out.println("========== Demo Equipment Created ==========");
    }

    private void add(String machine) {

        Equipment e = new Equipment();

        e.setMachineName(machine);
        e.setConditionStatus("GOOD");
        e.setLastMaintenanceDate("2026-07-01");

        repository.save(e);
    }

    private void addPair(double weight) {

        add(weight + " kg Dumbbell A");
        add(weight + " kg Dumbbell B");
    }

}