OPENQASM 3.0;
include "stdgates.inc";
gate rzz(p0) _gate_q_0, _gate_q_1 {
  cx _gate_q_0, _gate_q_1;
  rz(p0) _gate_q_1;
  cx _gate_q_0, _gate_q_1;
}
bit[3] meas;
qubit[3] q;
h q[0];
cp(0.75) q[0], q[1];
ccx q[0], q[1], q[2];
U(0.3, 0.2, 0.1) q[2];
barrier q[0], q[1], q[2];
cy q[1], q[2];
rzz(0.4) q[0], q[2];
barrier q[0], q[1], q[2];
meas[0] = measure q[0];
meas[1] = measure q[1];
meas[2] = measure q[2];
