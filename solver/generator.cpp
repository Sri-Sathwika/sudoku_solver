#include <iostream>
#include <vector>
#include <algorithm>
#include <random>
#include <chrono>

using namespace std;

mt19937 rng(
    chrono::high_resolution_clock::now()
        .time_since_epoch()
        .count());

bool isValid(
    vector<vector<int>> &board,
    int row,
    int col,
    int num)
{
    for (int j = 0; j < 9; j++)
        if (board[row][j] == num)
            return false;

    for (int i = 0; i < 9; i++)
        if (board[i][col] == num)
            return false;

    int sr = row - row % 3;
    int sc = col - col % 3;

    for (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
            if (board[sr + i][sc + j] == num)
                return false;
        }
    }

    return true;
}

bool solve(vector<vector<int>> &board)
{
    for (int row = 0; row < 9; row++)
    {
        for (int col = 0; col < 9; col++)
        {
            if (board[row][col] == 0)
            {
                vector<int> nums =
                    {1,2,3,4,5,6,7,8,9};

                shuffle(
                    nums.begin(),
                    nums.end(),
                    rng);

                for (int num : nums)
                {
                    if (isValid(board,row,col,num))
                    {
                        board[row][col] = num;

                        if (solve(board))
                            return true;

                        board[row][col] = 0;
                    }
                }

                return false;
            }
        }
    }

    return true;
}

void removeCells(
    vector<vector<int>> &board,
    int removeCount)
{
    uniform_int_distribution<int> dist(0,8);

    while(removeCount > 0)
    {
        int row = dist(rng);
        int col = dist(rng);

        if(board[row][col] != 0)
        {
            board[row][col] = 0;
            removeCount--;
        }
    }
}

int main()
{
    string difficulty;
    cin >> difficulty;

    vector<vector<int>> board(
        9,
        vector<int>(9,0));

    solve(board);

    vector<vector<int>> solution = board;

    int removeCount;

    if(difficulty == "easy")
        removeCount = 35;
    else if(difficulty == "medium")
        removeCount = 45;
    else
        removeCount = 55;

    removeCells(board, removeCount);

    cout << "PUZZLE\n";

    for(int i=0;i<9;i++)
    {
        for(int j=0;j<9;j++)
        {
            cout << board[i][j];

            if(j<8)
                cout << " ";
        }
        cout << "\n";
    }

    cout << "SOLUTION\n";

    for(int i=0;i<9;i++)
    {
        for(int j=0;j<9;j++)
        {
            cout << solution[i][j];

            if(j<8)
                cout << " ";
        }
        cout << "\n";
    }

    return 0;
}