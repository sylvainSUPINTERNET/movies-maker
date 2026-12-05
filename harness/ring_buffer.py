from multiprocessing.shared_memory import SharedMemory
import msgpack
from collections import deque

shm_size = 1024
shm_a  = SharedMemory(
    name="orchestrator_shared_buffer",
    create=True,
    size=shm_size
)
buf = shm_a.buf

read = 0
write = 0

# Initialize read and write pointers in the shared memory buffer
if buf:
    buf[0:2] = read.to_bytes(2, byteorder="little") # read
    buf[2:4] = write.to_bytes(2, byteorder="little") # write

agent1 = {
    "threadId": 1,
    "message": "hello from agent1"
}

agent2 = {
    "threadId": 2,
    "message": "hello from agent2"
}

queue = deque()
queue.append(agent1)
queue.append(agent2)

max_capacity = shm_size - 4
while queue:
    data = msgpack.packb(queue[0])

    if buf:
        read = int.from_bytes(buf[0:2], "little")

        free = (read - write - 1) % max_capacity

        if data and len(data) > free:
            print("Not enough space in shared memory buffer")
            break

        try:
            if data and buf:
                data_len = len(data)
                start = 4 + write

                remaining = max_capacity - write

                if data_len <= remaining:
                    buf[start:start + data_len] = data
                else:
                    # Écrire ce qui rentre à la fin
                    buf[start:shm_size] = data[:remaining]

                    # Écrire le reste au début
                    buf[4:4 + data_len - remaining] = data[remaining:]

                write = (write + data_len) % max_capacity

                buf[2:4] = write.to_bytes(2, "little")
                queue.popleft()

        except Exception as e:
            print(f"Error writing to shared memory: {e}")
            break



# should be done on TUI side ( in // )

shm = SharedMemory(
    name="orchestrator_shared_buffer",
    create=False
)

buf = shm.buf
if buf:
    read = int.from_bytes(buf[0:2], "little")
    write = int.from_bytes(buf[2:4], "little")

    if read != write:
        if read < write:
            data = bytes(buf[4 + read : 4 + write])
        else:
            data = bytes(buf[4 + read :]) + bytes(buf[4 : 4 + write])

        unpacker = msgpack.Unpacker(raw=False)
        unpacker.feed(data)
        for message in unpacker:
            print(message)

        buf[0:2] = write.to_bytes(2, "little")
