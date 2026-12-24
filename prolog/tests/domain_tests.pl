:- use_module(library(plunit)).
:- use_module('../domain/scheduler_domain',
	[ can_teach/2,
	  replace_facts/1,
	  solve_schedule/1
	]).

given(Facts) :-
	replace_facts(Facts).

:- begin_tests(domain_tests).

test(skills_match, [true(Teacher==mr_jansen)]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math)]),
	can_teach(Teacher, algebra).

test(skills_mismatch, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(lab_chemistry, chemistry)]),
	can_teach(mr_jansen, lab_chemistry).

test(empty_database_returns_empty_schedule, [true(Schedule==[])]) :-
	given([]),
	solve_schedule(Schedule).

test(single_class_scheduled, [true(Schedule==[class(algebra, 1, mr_jansen, none, slot(1, 1))])]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 1), teacher_available(mr_jansen, slot(1, 1))]),
	solve_schedule(Schedule).

test(teacher_assigned_to_all_course_classes, [true(Teachers==[mr_jansen, mr_jansen]), nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(1, 2))]),
	solve_schedule(Schedule),
	findall(T,
		member(class(algebra, _, T, _, _),
			Schedule),
		Teachers).

test(availability_adherence, [true(Slot==slot(2, 4))]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 1), teacher_available(mr_jansen, slot(2, 4))]),
	solve_schedule([class(algebra, 1, mr_jansen, none, Slot)]).

test(insufficient_availability_fails, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), teacher_available(mr_jansen, slot(1, 1))]),
	solve_schedule(_).

test(no_double_booking_fails_when_same_slot, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_requires(geometry, math), course_classes(algebra, 1), course_classes(geometry, 1), teacher_available(mr_jansen, slot(1, 1))]),
	solve_schedule(_).

test(no_double_booking_succeeds_with_distinct_slots, [nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_requires(geometry, math), course_classes(algebra, 1), course_classes(geometry, 1), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(1, 2))]),
	solve_schedule(Schedule),
	member(class(algebra, 1, mr_jansen, none, SlotA),
		Schedule),
	member(class(geometry, 1, mr_jansen, none, SlotB),
		Schedule),
	SlotA \== SlotB.

test(successive_slot_constraint_satisfied, [true([SlotA, SlotB]==[slot(1, 3), slot(1, 4)]), nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), course_constraint(algebra, successive(1, 2)), teacher_available(mr_jansen, slot(1, 3)), teacher_available(mr_jansen, slot(1, 4))]),
	solve_schedule(Schedule),
	member(class(algebra, 1, _, none, SlotA),
		Schedule),
	member(class(algebra, 2, _, none, SlotB),
		Schedule).

test(successive_slot_constraint_fails_if_non_consecutive, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), course_constraint(algebra, successive(1, 2)), teacher_available(mr_jansen, slot(1, 3)), teacher_available(mr_jansen, slot(1, 5))]),
	solve_schedule(_).

test(min_day_gap_constraint_satisfied, [nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), course_constraint(algebra, min_day_gap(1, 2, 1)), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(3, 1))]),
	solve_schedule(Schedule),
	member(class(algebra,
			1,
			_,
			none,
			slot(DayA, _)),
		Schedule),
	member(class(algebra,
			2,
			_,
			none,
			slot(DayB, _)),
		Schedule),
	DayB - DayA >= 2.

test(min_day_gap_constraint_fails_if_insufficient_gap, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), course_constraint(algebra, min_day_gap(1, 2, 1)), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(2, 1))]),
	solve_schedule(_).

test(conflicting_constraints_fail_cleanly, [fail]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), course_constraint(algebra, successive(1, 2)), course_constraint(algebra, min_day_gap(1, 2, 1)), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(1, 2)), teacher_available(mr_jansen, slot(3, 1))]),
	solve_schedule(_).

test(multiple_courses_and_teachers, [nondet]) :-
	given([teacher_skill(mr_jansen, math), teacher_skill(ms_smith, english), course_requires(algebra, math), course_requires(literature, english), course_classes(algebra, 1), course_classes(literature, 1), teacher_available(mr_jansen, slot(1, 1)), teacher_available(ms_smith, slot(1, 1))]),
	solve_schedule(Schedule),
	member(class(algebra,
			1,
			mr_jansen,
			none,
			slot(1, 1)),
		Schedule),
	member(class(literature,
			1,
			ms_smith,
			none,
			slot(1, 1)),
		Schedule).

test(invalid_room_capacity_rejected, [fail]) :-
	replace_facts([room(room_a, 0)]).

test(shared_facility_selects_room, [true(Room==science_lab)]) :-
	given([teacher_skill(mr_jansen, chemistry), course_requires(lab_chemistry, chemistry), course_classes(lab_chemistry, 1), teacher_available(mr_jansen, slot(1, 1)), room(classroom, 30), room(science_lab, 20), room_facility(science_lab, science_lab), course_facility(lab_chemistry, science_lab)]),
	solve_schedule([class(lab_chemistry, 1, mr_jansen, Room, _)]).

test(one_of_facility_matches, [nondet]) :-
	given([teacher_skill(mr_jansen, chemistry), course_requires(lab_chemistry, chemistry), course_classes(lab_chemistry, 1), teacher_available(mr_jansen, slot(1, 1)), room(science_lab, 20), room_facility(science_lab, science_lab), course_facility(lab_chemistry, science_lab), course_facility(lab_chemistry, computer_room)]),
	solve_schedule([class(lab_chemistry, 1, _, science_lab, _)]).

test(unmatched_facility_fails, [fail]) :-
	given([teacher_skill(mr_jansen, chemistry), course_requires(lab_chemistry, chemistry), course_classes(lab_chemistry, 1), teacher_available(mr_jansen, slot(1, 1)), room(gym, 40), room_facility(gym, gymnasium), course_facility(lab_chemistry, science_lab)]),
	solve_schedule(_).

test(combined_facility_requires_same_tag, [true(Room==hood_lab)]) :-
	given([teacher_skill(mr_jansen, chemistry), course_requires(lab_chemistry, chemistry), course_classes(lab_chemistry, 1), teacher_available(mr_jansen, slot(1, 1)), room(science_lab, 20), room_facility(science_lab, science_lab), room_facility(science_lab, fume_hood), room(hood_lab, 16), room_facility(hood_lab, science_lab_with_fume_hood), course_facility(lab_chemistry, science_lab_with_fume_hood)]),
	solve_schedule([class(lab_chemistry, 1, _, Room, _)]).

test(course_classes_may_use_different_rooms, [nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 2), teacher_available(mr_jansen, slot(1, 1)), teacher_available(mr_jansen, slot(1, 2)), room(room_a, 30), room(room_b, 30)]),
	solve_schedule(Schedule),
	member(class(algebra, 1, _, RoomA, _),
		Schedule),
	member(class(algebra, 2, _, RoomB, _),
		Schedule),
	RoomA \== RoomB.

test(room_collision_fails, [fail]) :-
	given([teacher_skill(mr_jansen, math), teacher_skill(ms_smith, english), course_requires(algebra, math), course_requires(literature, english), course_classes(algebra, 1), course_classes(literature, 1), teacher_available(mr_jansen, slot(1, 1)), teacher_available(ms_smith, slot(1, 1)), room(room_a, 30)]),
	solve_schedule(_).

test(distinct_rooms_share_a_slot, [nondet]) :-
	given([teacher_skill(mr_jansen, math), teacher_skill(ms_smith, english), course_requires(algebra, math), course_requires(literature, english), course_classes(algebra, 1), course_classes(literature, 1), teacher_available(mr_jansen, slot(1, 1)), teacher_available(ms_smith, slot(1, 1)), room(room_a, 30), room(room_b, 30)]),
	solve_schedule(Schedule),
	member(class(algebra, 1, _, RoomA, slot(1, 1)),
		Schedule),
	member(class(literature, 1, _, RoomB, slot(1, 1)),
		Schedule),
	RoomA \== RoomB.

test(course_without_facilities_uses_any_room, [nondet]) :-
	given([teacher_skill(mr_jansen, math), course_requires(algebra, math), course_classes(algebra, 1), teacher_available(mr_jansen, slot(1, 1)), room(room_a, 30), room_facility(room_a, gymnasium)]),
	solve_schedule([class(algebra, 1, _, room_a, _)]).

:- end_tests(domain_tests).
