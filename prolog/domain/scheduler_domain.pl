:- module(scheduler_domain,
	[ can_teach/2,
	  replace_facts/1,
	  room_suits/2,
	  solve_schedule/1
	]).

:- use_module(library(clpfd)).

:- dynamic teacher_skill/2.
:- dynamic course_requires/2.
:- dynamic course_classes/2.
:- dynamic course_constraint/2.
:- dynamic teacher_available/2.
:- dynamic room/2.
:- dynamic room_facility/2.
:- dynamic course_facility/2.

% Replace the current dynamic database with validated domain facts.
replace_facts(Facts) :-
	clear_form,
	maplist(assert_domain_fact, Facts).

clear_form :-
	retractall(teacher_skill(_, _)),
	retractall(course_requires(_, _)),
	retractall(course_classes(_, _)),
	retractall(course_constraint(_, _)),
	retractall(teacher_available(_, _)),
	retractall(room(_, _)),
	retractall(room_facility(_, _)),
	retractall(course_facility(_, _)).

assert_domain_fact(teacher_skill(Teacher, Skill)) :-
	assertz(teacher_skill(Teacher, Skill)).
assert_domain_fact(course_requires(Course, Skill)) :-
	assertz(course_requires(Course, Skill)).
assert_domain_fact(course_classes(Course, Count)) :-
	assertz(course_classes(Course, Count)).
assert_domain_fact(course_constraint(Course, Constraint)) :-
	assertz(course_constraint(Course, Constraint)).
assert_domain_fact(teacher_available(Teacher, Slot)) :-
	assertz(teacher_available(Teacher, Slot)).
assert_domain_fact(room(Room, Capacity)) :-
	integer(Capacity),
	Capacity > 0,
	assertz(room(Room, Capacity)).
assert_domain_fact(room_facility(Room, Facility)) :-
	assertz(room_facility(Room, Facility)).
assert_domain_fact(course_facility(Course, Facility)) :-
	assertz(course_facility(Course, Facility)).

% can_teach(?Teacher, ?Course)
% Matches a teacher to a course based on shared skills.
can_teach(Teacher, Course) :-
	teacher_skill(Teacher, Skill),
	course_requires(Course, Skill).

% room_suits(?Room, ?Course)
% A shared facility matches, the same way one shared skill matches.
% A course with no facility facts can use any declared room.
room_suits(Room, Course) :-
	\+ course_facility(Course, _),
	!,
	room(Room, _).
room_suits(Room, Course) :-
	room(Room, _),
	course_facility(Course, Facility),
	room_facility(Room, Facility).

% solve_schedule(-Schedule)
% Solves the timetable CSP returning class/5 terms.
solve_schedule(Schedule) :-
	collect_courses(Courses),
	generate_classes(Courses, Schedule, ClassSlots, TeacherClassesMap, RoomClassesMap),
	enforce_teacher_availability(TeacherClassesMap),
	enforce_room_collisions(RoomClassesMap),
	enforce_course_constraints(Schedule),
	extract_vars(ClassSlots, Vars),
	labeling([ff], Vars).

% Collect all unique courses and class counts from course_classes/2 facts.
collect_courses(Courses) :-
	findall(Course - Count,
		course_classes(Course, Count),
		Pairs),
	sort(Pairs, Courses).

% For each course, choose a qualified teacher and generate its classes.
generate_classes([], [], [], [], []).
generate_classes([Course-Count|RestCourses], Schedule, ClassSlots, [Teacher-TeacherSlots|RestMap], RoomMap) :-
	can_teach(Teacher, Course),
	course_class_indices(Count, Indices),
	generate_course_classes(Indices, Course, Teacher, Classes, TeacherSlots, RoomSlots),
	generate_classes(RestCourses, RestSchedule, RestClassSlots, RestMapRaw, RestRoomMap),
	append(Classes, RestSchedule, Schedule),
	append(TeacherSlots, RestClassSlots, ClassSlots),
	merge_keyed_slots(Teacher - TeacherSlots, RestMapRaw, RestMap),
	merge_room_slots(RoomSlots, RestRoomMap, RoomMap).

course_class_indices(Count, Indices) :-
	(Count =< 0 ->
	Indices = [];
	numlist(1, Count, Indices)).

generate_course_classes([], _Course, _Teacher, [], [], []).
generate_course_classes([Idx|RestIdx], Course, Teacher, [class(Course, Idx, Teacher, Room, slot(Day, Period))|RestClasses], [slot_ref(SlotIndex, Day, Period)|RestSlots], [Room-slot_ref(SlotIndex, Day, Period)|RestRoomSlots]) :-
	assign_room(Course, Room),
	Day in 1..5,
	Period in 1..8,
	SlotIndex #= (Day - 1)*8 + Period,
	generate_course_classes(RestIdx, Course, Teacher, RestClasses, RestSlots, RestRoomSlots).

assign_room(_Course, none) :-
	\+ room(_, _),
	!.
assign_room(Course, Room) :-
	room_suits(Room, Course).

merge_keyed_slots(Key-Slots, MapIn, MapOut) :-
	(select(Key - ExistingSlots, MapIn, RestMap) ->
	append(Slots, ExistingSlots, Combined),
		MapOut = [Key - Combined|RestMap];
	MapOut = [Key - Slots|MapIn]).

merge_room_slots([], Map, Map).
merge_room_slots([none-_|Rest], MapIn, MapOut) :-
	!,
	merge_room_slots(Rest, MapIn, MapOut).
merge_room_slots([Room-Slot|Rest], MapIn, MapOut) :-
	merge_keyed_slots(Room-[Slot], MapIn, MapMid),
	merge_room_slots(Rest, MapMid, MapOut).

% Enforce teacher availability and prevent double booking.
enforce_teacher_availability([]).
enforce_teacher_availability([Teacher-SlotRefs|Rest]) :-
	SlotRefs \== [],
	!,
	findall(Idx,
		(teacher_available(Teacher,
				slot(D, P)),
			integer(D),
			integer(P),
			D >= 1,
			D =< 5,
			P >= 1,
			P =< 8,
			Idx is (D - 1)*8 + P),
		RawIndices),
	sort(RawIndices, AllowedIndices),
	AllowedIndices \== [],
	list_to_fdset(AllowedIndices, FdSet),
	constrain_teacher_slots(SlotRefs, FdSet, SlotIndexVars),
	all_distinct(SlotIndexVars),
	enforce_teacher_availability(Rest).
enforce_teacher_availability([_Teacher-[]|Rest]) :-
	enforce_teacher_availability(Rest).

constrain_teacher_slots([], _FdSet, []).
constrain_teacher_slots([slot_ref(SlotIndex, _Day, _Period)|RestRefs], FdSet, [SlotIndex|RestVars]) :-
	in_set(SlotIndex, FdSet),
	constrain_teacher_slots(RestRefs, FdSet, RestVars).

% A room holds one class per timeslot. Unassigned classes carry room `none`.
enforce_room_collisions([]).
enforce_room_collisions([_Room-SlotRefs|Rest]) :-
	slot_indices(SlotRefs, SlotIndexVars),
	all_distinct(SlotIndexVars),
	enforce_room_collisions(Rest).

slot_indices([], []).
slot_indices([slot_ref(SlotIndex, _Day, _Period)|Rest], [SlotIndex|RestIndices]) :-
	slot_indices(Rest, RestIndices).

% Enforce declared course constraints (successive, min_day_gap).
enforce_course_constraints(Schedule) :-
	findall(Course - Constraint,
		course_constraint(Course, Constraint),
		Constraints),
	apply_constraints(Constraints, Schedule).

apply_constraints([], _Schedule).
apply_constraints([Course-Constraint|Rest], Schedule) :-
	apply_constraint(Constraint, Course, Schedule),
	apply_constraints(Rest, Schedule).

apply_constraint(successive(A, B), Course, Schedule) :-
	member(class(Course,
			A,
			_,
			_,
			slot(DayA, PeriodA)),
		Schedule),
	member(class(Course,
			B,
			_,
			_,
			slot(DayB, PeriodB)),
		Schedule),
	DayB #= DayA,
	PeriodB #= PeriodA + 1.
apply_constraint(min_day_gap(A, B, Gap), Course, Schedule) :-
	member(class(Course,
			A,
			_,
			_,
			slot(DayA, _)),
		Schedule),
	member(class(Course,
			B,
			_,
			_,
			slot(DayB, _)),
		Schedule),
	DayB - DayA #> Gap.

% Extract all Day and Period variables to be labeled.
extract_vars([], []).
extract_vars([slot_ref(_SlotIndex, Day, Period)|Rest], [Day, Period|RestVars]) :-
	extract_vars(Rest, RestVars).
